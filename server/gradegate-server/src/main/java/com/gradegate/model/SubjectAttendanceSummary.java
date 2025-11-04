package com.gradegate.model;

public class SubjectAttendanceSummary {
  private String subject;
  private int present;
  private int total;

  public String getSubject() { return subject; }
  public void setSubject(String subject) { this.subject = subject; }
  public int getPresent() { return present; }
  public void setPresent(int present) { this.present = present; }
  public int getTotal() { return total; }
  public void setTotal(int total) { this.total = total; }
  public double getPercent() { return total == 0 ? 0.0 : (present * 100.0) / total; }
}
