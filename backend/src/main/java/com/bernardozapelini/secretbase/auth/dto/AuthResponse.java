package com.bernardozapelini.secretbase.auth.dto;

import com.bernardozapelini.secretbase.user.dto.UserResponse;

public record AuthResponse(String token, UserResponse user) {}
