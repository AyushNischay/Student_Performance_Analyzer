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
  @PostMapping public ResponseEntity<Void> create(@RequestBody Student s) { dao.insert(s); return ResponseEntity.status(HttpStatus.CREATED).build(); }
  @PutMapping("/{id}") public ResponseEntity<Void> update(@PathVariable String id, @RequestBody Student s) { s.setId(id); dao.update(s); return ResponseEntity.ok().build(); }
  @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable String id) { dao.delete(id); return ResponseEntity.noContent().build(); }
}
