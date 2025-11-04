package com.gradegate.model;

public class Exam {
  private String id;
  private String name;
  private String date; // YYYY-MM-DD
  private String term; // e.g. Term 1, Midterm
  private String clazz; // class
  private String section;
  private int maxMarks;
  private Double weightage; // nullable

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getDate() { return date; }
  public void setDate(String date) { this.date = date; }
  public String getTerm() { return term; }
  public void setTerm(String term) { this.term = term; }
  public String getClazz() { return clazz; }
  public void setClazz(String clazz) { this.clazz = clazz; }
  public String getSection() { return section; }
  public void setSection(String section) { this.section = section; }
  public int getMaxMarks() { return maxMarks; }
  public void setMaxMarks(int maxMarks) { this.maxMarks = maxMarks; }
  public Double getWeightage() { return weightage; }
  public void setWeightage(Double weightage) { this.weightage = weightage; }
}
