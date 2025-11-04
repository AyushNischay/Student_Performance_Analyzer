package com.gradegate;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.boot.web.server.ConfigurableWebServerFactory;

import java.io.IOException;
import java.net.DatagramSocket;
import java.net.ServerSocket;

@SpringBootApplication
public class GradegateServerApplication {
  public static void main(String[] args) {
    SpringApplication.run(GradegateServerApplication.class, args);
  }

  @Bean
  public WebServerFactoryCustomizer<ConfigurableWebServerFactory> portFallbackCustomizer(
      @Value("${server.port:8080}") int configuredPort) {
    return factory -> {
      int target = findAvailablePort(configuredPort, configuredPort + 100);
      if (target == -1) {
        target = 0;
      }
      if (target != configuredPort) {
        System.out.println("[Port-Fallback] Port " + configuredPort + " is busy. Switching to " + (target == 0 ? "auto-assigned" : target));
      }
      factory.setPort(target);
    };
  }

  private static int findAvailablePort(int startInclusive, int endInclusive) {
    for (int port = startInclusive; port <= endInclusive; port++) {
      if (isPortAvailable(port)) {
        return port;
      }
    }
    return -1;
  }

  private static boolean isPortAvailable(int port) {
    try (ServerSocket serverSocket = new ServerSocket(port); DatagramSocket datagramSocket = new DatagramSocket(port)) {
      serverSocket.setReuseAddress(false);
      datagramSocket.setReuseAddress(false);
      return true;
    } catch (IOException ex) {
      return false;
    }
  }
}
