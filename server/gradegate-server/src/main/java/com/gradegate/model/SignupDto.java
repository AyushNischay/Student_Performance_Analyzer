package com.gradegate.model;

import lombok.Data;

@Data
public class SignupDto {
  private String name;
  private String email;
  private String password;
  private String role; // student | teacher | admin
}
