package com.gradegate.dao;

import com.gradegate.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Optional;

@Repository
public class UserDao {
  @Autowired JdbcTemplate jdbc;

  private User map(ResultSet rs, int i) throws SQLException {
    User u = new User();
    u.setId(rs.getString("id"));
    u.setEmail(rs.getString("email"));
    u.setPasswordHash(rs.getString("password_hash"));
    u.setRole(rs.getString("role"));
    u.setName(rs.getString("name"));
    return u;
  }

  public Optional<User> findByEmail(String email) {
    var list = jdbc.query("SELECT * FROM users WHERE email=?", this::map, email);
    return list.stream().findFirst();
  }

  public int updatePasswordHashByEmail(String email, String hash) {
    return jdbc.update("UPDATE users SET password_hash=? WHERE email=?", hash, email);
  }

  public int insert(User u) {
    return jdbc.update(
      "INSERT INTO users (id,email,password_hash,role,name) VALUES (?,?,?,?,?)",
      u.getId(), u.getEmail(), u.getPasswordHash(), u.getRole(), u.getName()
    );
  }
}
