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
  @PostMapping public ResponseEntity<Void> create(@RequestBody Teacher t) { dao.insert(t); return ResponseEntity.status(HttpStatus.CREATED).build(); }
  @PutMapping("/{id}") public ResponseEntity<Void> update(@PathVariable String id, @RequestBody Teacher t) { t.setId(id); dao.update(t); return ResponseEntity.ok().build(); }
  @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable String id) { dao.delete(id); return ResponseEntity.noContent().build(); }
}
