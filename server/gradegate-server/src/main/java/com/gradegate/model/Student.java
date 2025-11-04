package com.gradegate.model;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonProperty;
@Data
public class Student {
  private String id;
  private String name;
  private String email;
  private String phone;
  private LocalDate dob;
  private String bloodGroup;
  private String address;
  @JsonProperty("class")
  private String clazz; // maps "class"
  private String rollNumber;
  private String section;
  private LocalDate admissionDate;
  private String parentName;
  private String parentContact;
  private String status; // active/inactive
  private int attendance;
  private int averageMarks;
  private int rank;
  private BigDecimal cgpa;
}
