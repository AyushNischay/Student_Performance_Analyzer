package com.gradegate.controller;

import com.gradegate.model.LoginDto;
import com.gradegate.model.UserDto;
import com.gradegate.dao.UserDao;
import com.gradegate.model.User;
import com.gradegate.model.SignupDto;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCrypt;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  @Autowired UserDao users;

  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody LoginDto req) {
    var opt = users.findByEmail(req.getEmail());
    if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    User u = opt.get();
    if (u.getPasswordHash() == null || u.getPasswordHash().isBlank()) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }
    boolean ok = BCrypt.checkpw(req.getPassword(), u.getPasswordHash());
    if (!ok) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    UserDto dto = new UserDto();
    dto.setId(u.getId());
    dto.setEmail(u.getEmail());
    dto.setRole(u.getRole());
    dto.setName(u.getName());
    return ResponseEntity.ok(dto);
  }

  @PostMapping("/set-password")
  public ResponseEntity<?> setPassword(@RequestBody LoginDto req) {
    var opt = users.findByEmail(req.getEmail());
    if (opt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
    String salt = BCrypt.gensalt(10);
    String hash = BCrypt.hashpw(req.getPassword(), salt);
    users.updatePasswordHashByEmail(req.getEmail(), hash);
    return ResponseEntity.ok().build();
  }

  @PostMapping("/signup")
  public ResponseEntity<?> signup(@RequestBody SignupDto req) {
    // Validate role
    String role = req.getRole();
    if (role == null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("role is required");
    role = role.toLowerCase();
    if (!(role.equals("student") || role.equals("teacher") || role.equals("admin"))) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("invalid role");
    }
    // Check existing email
    var existing = users.findByEmail(req.getEmail());
    if (existing.isPresent()) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("email already in use");
    }
    // Create user with hashed password
    String id = java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    String salt = BCrypt.gensalt(10);
    String hash = BCrypt.hashpw(req.getPassword(), salt);
    User u = new User();
    u.setId(id);
    u.setEmail(req.getEmail());
    u.setPasswordHash(hash);
    u.setRole(role);
    u.setName(req.getName());
    users.insert(u);
    UserDto dto = new UserDto();
    dto.setId(u.getId());
    dto.setEmail(u.getEmail());
    dto.setRole(u.getRole());
    dto.setName(u.getName());
    return ResponseEntity.status(HttpStatus.CREATED).body(dto);
  }
}

