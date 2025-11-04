package com.gradegate.model;

public class AttendanceRecord {
  private String studentId;
  private String subject; // e.g. Mathematics
  private String status; // present | absent | late

  public AttendanceRecord() {}
  public AttendanceRecord(String studentId, String status) {
    this.studentId = studentId;
    this.status = status;
  }
  public AttendanceRecord(String studentId, String subject, String status) {
    this.studentId = studentId;
    this.subject = subject;
    this.status = status;
  }
  public String getStudentId() { return studentId; }
  public void setStudentId(String studentId) { this.studentId = studentId; }
  public String getSubject() { return subject; }
  public void setSubject(String subject) { this.subject = subject; }
  public String getStatus() { return status; }
  public void setStatus(String status) { this.status = status; }
}
