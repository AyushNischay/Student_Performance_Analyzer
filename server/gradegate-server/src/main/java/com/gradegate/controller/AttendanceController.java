package com.gradegate.controller;

import com.gradegate.dao.AttendanceDao;
import com.gradegate.dao.UserDao;
import com.gradegate.model.AttendanceRecord;
import com.gradegate.model.AttendanceRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {
  private final AttendanceDao dao;
  private final UserDao users;
  public AttendanceController(AttendanceDao dao, UserDao users) { this.dao = dao; this.users = users; }

  private boolean isTeacherOrAdmin(String email) {
    if (email == null || email.isBlank()) return false;
    var opt = users.findByEmail(email);
    if (opt.isEmpty()) return false;
    String role = opt.get().getRole();
    return "teacher".equalsIgnoreCase(role) || "admin".equalsIgnoreCase(role);
  }

  @PostMapping
  public ResponseEntity<Void> save(@RequestHeader(value = "X-Email", required = false) String email,
                                   @RequestBody AttendanceRequest req) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    if (req == null || req.getDate() == null) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
    }
    dao.save(req);
    return ResponseEntity.ok().build();
  }

  @GetMapping
  public ResponseEntity<List<AttendanceRecord>> get(@RequestHeader(value = "X-Email", required = false) String email,
      @RequestParam("date") String date,
      @RequestParam(value = "subject", required = false) String subject,
      @RequestParam(value = "class", required = false) String clazz,
      @RequestParam(value = "section", required = false) String section) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    if (date == null || date.isEmpty()) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
    }
    List<AttendanceRecord> out;
    if (subject != null && !subject.isEmpty()) {
      out = dao.findByDateAndSubject(date, subject, clazz, section);
    } else if (clazz == null || clazz.isEmpty()) {
      out = dao.findByDate(date);
    } else {
      out = dao.findByDateAndClass(date, clazz, section);
    }
    return ResponseEntity.ok(out);
  }

  @GetMapping(value = "/export.csv")
  public ResponseEntity<String> exportCsv(@RequestHeader(value = "X-Email", required = false) String email,
                                          @RequestParam("date") String date,
                                          @RequestParam(value = "class", required = false) String clazz,
                                          @RequestParam(value = "section", required = false) String section,
                                          @RequestParam(value = "subject", required = false) String subject) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    java.util.List<java.util.Map<String, Object>> rows = dao.exportDetailed(date, clazz, section, subject);
    StringBuilder sb = new StringBuilder();
    sb.append("date,student_id,name,roll_number,class,section,subject,status\n");
    for (Map<String, Object> r : rows) {
      sb.append(r.get("date")).append(',')
        .append(r.get("student_id")).append(',')
        .append(escapeCsv(String.valueOf(r.get("name")))).append(',')
        .append(escapeCsv(String.valueOf(r.get("roll_number")))).append(',')
        .append(r.get("class")).append(',')
        .append(r.get("section")).append(',')
        .append(escapeCsv(String.valueOf(r.get("subject")))).append(',')
        .append(r.get("status")).append('\n');
    }
    HttpHeaders headers = new HttpHeaders();
    headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=attendance-" + date + ".csv");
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

  @GetMapping("/summary/student/{id}")
  public ResponseEntity<List<Map<String, Object>>> studentSummary(@RequestHeader(value = "X-Email", required = false) String email,
                                                                 @PathVariable("id") String studentId) {
    // Allow if teacher/admin OR the student themselves
    boolean allow = isTeacherOrAdmin(email);
    if (!allow) {
      var opt = users.findByEmail(email);
      if (opt.isPresent()) {
        var u = opt.get();
        if ("student".equalsIgnoreCase(u.getRole()) && studentId.equalsIgnoreCase(u.getId())) {
          allow = true;
        }
      }
    }
    if (!allow) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    var rows = dao.studentSubjectSummary(studentId);
    return ResponseEntity.ok(rows);
  }
}
