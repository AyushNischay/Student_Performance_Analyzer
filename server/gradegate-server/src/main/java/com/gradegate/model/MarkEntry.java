package com.gradegate.model;

public class MarkEntry {
  private String examId;
  private String studentId;
  private String subject;
  private double marksObtained;

  public MarkEntry() {}
  public MarkEntry(String examId, String studentId, String subject, double marksObtained) {
    this.examId = examId;
    this.studentId = studentId;
    this.subject = subject;
    this.marksObtained = marksObtained;
  }
  public String getExamId() { return examId; }
  public void setExamId(String examId) { this.examId = examId; }
  public String getStudentId() { return studentId; }
  public void setStudentId(String studentId) { this.studentId = studentId; }
  public String getSubject() { return subject; }
  public void setSubject(String subject) { this.subject = subject; }
  public double getMarksObtained() { return marksObtained; }
  public void setMarksObtained(double marksObtained) { this.marksObtained = marksObtained; }
}
