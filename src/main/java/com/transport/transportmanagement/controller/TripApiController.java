package com.transport.transportmanagement.controller;

import com.transport.transportmanagement.model.Trip;
import com.transport.transportmanagement.repository.TripRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
public class TripApiController {

    private final TripRepository tripRepository;

    public TripApiController(TripRepository tripRepository) {
        this.tripRepository = tripRepository;
    }

    @GetMapping
    public List<Trip> getAll() {
        return tripRepository.findAll();
    }

    @PostMapping
    public Trip create(@RequestBody Trip trip) {
        trip.setId(null);
        return tripRepository.save(trip);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        tripRepository.deleteById(id);
    }
}

