package com.gradegate.model;

import java.util.List;

public class AttendanceRequest {
  private String date; // YYYY-MM-DD
  private List<AttendanceRecord> records;

  public AttendanceRequest() {}
  public AttendanceRequest(String date, List<AttendanceRecord> records) {
    this.date = date;
    this.records = records;
  }
  public String getDate() { return date; }
  public void setDate(String date) { this.date = date; }
  public List<AttendanceRecord> getRecords() { return records; }
  public void setRecords(List<AttendanceRecord> records) { this.records = records; }
}
