package com.gradegate.model;
import lombok.Data;
@Data
public class UserDto {
  private String id;
  private String email;
  private String role; // student/teacher/admin
  private String name;
}
