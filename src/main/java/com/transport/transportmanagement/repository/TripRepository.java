package com.transport.transportmanagement.repository;

import com.transport.transportmanagement.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TripRepository extends JpaRepository<Trip, Long> {
}

