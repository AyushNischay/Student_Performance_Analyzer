package com.gradegate.model;

import java.util.List;

public class MarksUpsertRequest {
  private String examId;
  private String subject;
  private List<StudentMark> entries;

  public static class StudentMark {
    private String studentId;
    private double marksObtained;
    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public double getMarksObtained() { return marksObtained; }
    public void setMarksObtained(double marksObtained) { this.marksObtained = marksObtained; }
  }

  public String getExamId() { return examId; }
  public void setExamId(String examId) { this.examId = examId; }
  public String getSubject() { return subject; }
  public void setSubject(String subject) { this.subject = subject; }
  public List<StudentMark> getEntries() { return entries; }
  public void setEntries(List<StudentMark> entries) { this.entries = entries; }
}
