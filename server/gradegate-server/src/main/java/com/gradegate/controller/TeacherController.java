package com.gradegate.controller;

import com.gradegate.dao.TeacherDao;
import com.gradegate.model.Teacher;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import java.util.List;

@RestController
@RequestMapping("/api/teachers")
public class TeacherController {
  private final TeacherDao dao;
  public TeacherController(TeacherDao dao) { this.dao = dao; }

  @GetMapping public List<Teacher> all() { return dao.findAll(); }
  @GetMapping("/by-email") public ResponseEntity<Teacher> byEmail(@RequestParam("email") String email) {
    Teacher t = dao.findByEmail(email);
    if (t == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    return ResponseEntity.ok(t);
  }
  @GetMapping("/{id}") public ResponseEntity<Teacher> one(@PathVariable String id) {
    Teacher t = dao.findById(id);
    if (t == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    return ResponseEntity.ok(t);
  }
  @PostMapping public ResponseEntity<Teacher> create(@RequestBody Teacher t) {
    dao.insert(t);
    Teacher created = dao.findById(t.getId());
    if (created == null) return ResponseEntity.status(HttpStatus.CREATED).build();
    return ResponseEntity.status(HttpStatus.CREATED).body(created);
  }
  @PutMapping("/{id}") public ResponseEntity<Void> update(@PathVariable String id, @RequestBody Teacher t) { t.setId(id); dao.update(t); return ResponseEntity.ok().build(); }
  @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable String id) { dao.delete(id); return ResponseEntity.noContent().build(); }
}
