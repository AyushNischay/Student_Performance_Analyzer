package com.gradegate.controller;

import com.gradegate.model.LoginDto;
import com.gradegate.model.UserDto;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody LoginDto req) {
    if ("password".equals(req
    .getPassword())) {
      UserDto u = new UserDto();
      u.setEmail(req.getEmail());
      if ("student@test.com".equals(req.getEmail())) { u.setId("1"); u.setRole("student"); u.setName("John Doe"); }
      else if ("teacher@test.com".equals(req.getEmail())) { u.setId("2"); u.setRole("teacher"); u.setName("Sarah Smith"); }
      else if ("admin@test.com".equals(req.getEmail())) { u.setId("3"); u.setRole("admin"); u.setName("Admin User"); }
      else return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
      return ResponseEntity.ok(u);
    }
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
  }
}
