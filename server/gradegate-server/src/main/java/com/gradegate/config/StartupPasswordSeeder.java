package com.gradegate.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.bcrypt.BCrypt;

@Component
public class StartupPasswordSeeder implements ApplicationRunner {
  @Autowired JdbcTemplate jdbc;

  @Override
  public void run(ApplicationArguments args) throws Exception {
    String salt = BCrypt.gensalt(10);
    String hash = BCrypt.hashpw("pass", salt);
    jdbc.update("UPDATE users SET password_hash=? WHERE password_hash IS NULL OR password_hash=''", hash);
  }
}
