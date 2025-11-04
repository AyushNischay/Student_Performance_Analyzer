package com.gradegate.controller;

import com.gradegate.dao.StudentDao;
import com.gradegate.model.Student;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {
  private final StudentDao dao;
  public StudentController(StudentDao dao) { this.dao = dao; }

  @GetMapping public List<Student> all() { return dao.findAll(); }
  @GetMapping("/by-email") public ResponseEntity<Student> byEmail(@RequestParam("email") String email) {
    Student s = dao.findByEmail(email);
    if (s == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    return ResponseEntity.ok(s);
  }
  @GetMapping("/{id}") public ResponseEntity<Student> one(@PathVariable String id) {
    Student s = dao.findById(id);
    if (s == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    return ResponseEntity.ok(s);
  }
  @PostMapping public ResponseEntity<Student> create(@RequestBody Student s) {
    Student created = dao.insert(s);
    return ResponseEntity.status(HttpStatus.CREATED).body(created);
  }
  @PutMapping("/{id}") public ResponseEntity<Void> update(@PathVariable String id, @RequestBody Student s) { s.setId(id); dao.update(s); return ResponseEntity.ok().build(); }
  @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable String id) { dao.delete(id); return ResponseEntity.noContent().build(); }
}
