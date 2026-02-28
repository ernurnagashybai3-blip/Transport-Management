package com.transport.transportmanagement.controller;

import com.transport.transportmanagement.model.Route;
import com.transport.transportmanagement.repository.RouteRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/routes")
public class RouteApiController {

    private final RouteRepository routeRepository;

    public RouteApiController(RouteRepository routeRepository) {
        this.routeRepository = routeRepository;
    }

    @GetMapping
    public List<Route> getAll() {
        return routeRepository.findAll();
    }

    @PostMapping
    public Route create(@RequestBody Route route) {
        route.setId(null);
        return routeRepository.save(route);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        routeRepository.deleteById(id);
    }
}

