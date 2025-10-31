package com.gradegate.model;
import lombok.Data;
import java.util.List;
@Data
public class Teacher {
  private String id;
  private String name;
  private String email;
  private String phone;
  private String status;
  private List<String> subjects;
  private List<String> assignments;
}
