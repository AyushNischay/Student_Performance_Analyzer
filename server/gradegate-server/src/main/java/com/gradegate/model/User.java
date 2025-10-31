package com.gradegate.model;

import lombok.Data;

@Data
public class User {
  private String id;
  private String email;
  private String passwordHash;
  private String role;
  private String name;
}
