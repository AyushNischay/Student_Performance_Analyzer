package com.gradegate.controller;

import com.gradegate.dao.ExamDao;
import com.gradegate.dao.MarksDao;
import com.gradegate.dao.UserDao;
import com.gradegate.model.Exam;
import com.gradegate.model.MarksUpsertRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataAccessException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/marks")
public class MarksController {
  private final ExamDao exams;
  private final MarksDao marks;
  private final UserDao users;
  public MarksController(ExamDao exams, MarksDao marks, UserDao users) {
    this.exams = exams; this.marks = marks; this.users = users;
  }

  private boolean isTeacherOrAdmin(String email) {
    if (email == null || email.isBlank()) return false;
    var opt = users.findByEmail(email);
    return opt.isPresent() && ("teacher".equalsIgnoreCase(opt.get().getRole()) || "admin".equalsIgnoreCase(opt.get().getRole()));
  }

  @PostMapping("/exams")
  public ResponseEntity<?> createOrUpdateExam(@RequestHeader(value = "X-Email", required = false) String email,
                                              @RequestBody Exam e) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    // Basic validation vs schema
    if (e.getName() == null || e.getName().isBlank()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("name is required");
    if (e.getDate() == null || e.getDate().isBlank()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("date (YYYY-MM-DD) is required");
    if (e.getClazz() == null || e.getClazz().isBlank()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("class is required");
    if (e.getSection() == null || e.getSection().isBlank()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("section is required");
    if (e.getMaxMarks() <= 0) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("maxMarks must be > 0");
    try {
      java.sql.Date.valueOf(e.getDate()); // validate format
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("date must be in YYYY-MM-DD format");
    }
    try {
      if (e.getId() == null || e.getId().isBlank()) {
        exams.insert(e);
      } else {
        exams.update(e);
      }
    } catch (DataAccessException ex) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ex.getMessage());
    }
    return ResponseEntity.status(HttpStatus.OK).body(exams.findById(e.getId()));
  }

  @GetMapping("/exams")
  public List<Exam> listExams(@RequestHeader(value = "X-Email", required = false) String email,
                              @RequestParam(value = "class", required = false) String clazz,
                              @RequestParam(value = "section", required = false) String section,
                              @RequestParam(value = "term", required = false) String term) {
    return exams.list(clazz, section, term);
  }

  @PostMapping
  @Transactional
  public ResponseEntity<?> upsert(@RequestHeader(value = "X-Email", required = false) String email,
                                  @RequestBody MarksUpsertRequest req) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    if (req.getExamId() == null || req.getExamId().isBlank() || req.getSubject() == null || req.getSubject().isBlank()) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("examId and subject are required");
    }
    var exam = exams.findById(req.getExamId());
    if (exam == null) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid examId");
    }
    if (req.getEntries() == null || req.getEntries().isEmpty()) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("entries cannot be empty");
    }
    // Validate marks range
    for (var m : req.getEntries()) {
      if (m.getStudentId() == null || m.getStudentId().isBlank()) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("entry.studentId is required");
      }
      if (m.getMarksObtained() < 0 || m.getMarksObtained() > exam.getMaxMarks()) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("marksObtained must be between 0 and maxMarks");
      }
    }
    try {
      marks.upsertMarks(req);
    } catch (DataAccessException ex) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ex.getMessage());
    }
    return ResponseEntity.ok().build();
  }

  @GetMapping
  public List<Map<String, Object>> get(@RequestHeader(value = "X-Email", required = false) String email,
                                       @RequestParam(value = "studentId", required = false) String studentId,
                                       @RequestParam(value = "examId", required = false) String examId,
                                       @RequestParam(value = "subject", required = false) String subject,
                                       @RequestParam(value = "class", required = false) String clazz,
                                       @RequestParam(value = "section", required = false) String section) {
    // If student role, restrict to their own records
    if (email != null && !email.isBlank()) {
      var opt = users.findByEmail(email);
      if (opt.isPresent() && "student".equalsIgnoreCase(opt.get().getRole())) {
        studentId = opt.get().getId();
      }
    }
    return marks.findMarks(studentId, examId, subject, clazz, section);
  }

  @GetMapping("/export.csv")
  public ResponseEntity<String> exportCsv(@RequestHeader(value = "X-Email", required = false) String email,
                                          @RequestParam(value = "examId", required = false) String examId,
                                          @RequestParam(value = "class", required = false) String clazz,
                                          @RequestParam(value = "section", required = false) String section,
                                          @RequestParam(value = "subject", required = false) String subject) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    List<Map<String, Object>> rows = marks.exportDetailed(examId, clazz, section, subject);
    StringBuilder sb = new StringBuilder();
    sb.append("date,exam_name,term,class,section,student_id,name,roll_number,subject,marks_obtained,max_marks,percent,grade\n");
    for (Map<String, Object> r : rows) {
      double obtained = ((Number) r.get("marks_obtained")).doubleValue();
      double max = ((Number) r.get("max_marks")).doubleValue();
      double percent = max == 0 ? 0 : (obtained * 100.0 / max);
      String grade = gradeFromPercent(percent);
      sb.append(r.get("date")).append(',')
        .append(escapeCsv(String.valueOf(r.get("exam_name")))).append(',')
        .append(escapeCsv(String.valueOf(r.get("term")))).append(',')
        .append(r.get("class")).append(',')
        .append(r.get("section")).append(',')
        .append(r.get("student_id")).append(',')
        .append(escapeCsv(String.valueOf(r.get("name")))).append(',')
        .append(escapeCsv(String.valueOf(r.get("roll_number")))).append(',')
        .append(escapeCsv(String.valueOf(r.get("subject")))).append(',')
        .append(obtained).append(',')
        .append(max).append(',')
        .append(String.format(java.util.Locale.US, "%.2f", percent)).append(',')
        .append(grade).append('\n');
    }
    HttpHeaders headers = new HttpHeaders();
    headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=marks-export.csv");
    headers.add(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8");
    return new ResponseEntity<>(sb.toString(), headers, HttpStatus.OK);
  }

  private static String escapeCsv(String v) {
    if (v == null) return "";
    if (v.contains(",") || v.contains("\"") || v.contains("\n")) {
      return '"' + v.replace("\"", "\"\"") + '"';
    }
    return v;
  }

  private static String gradeFromPercent(double p) {
    if (p >= 90) return "A";
    if (p >= 75) return "B";
    if (p >= 60) return "C";
    if (p >= 40) return "D";
    return "F";
  }
}
