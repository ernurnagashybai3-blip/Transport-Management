package com.transport.transportmanagement.controller;

import com.transport.transportmanagement.model.Bus;
import com.transport.transportmanagement.repository.BusRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/buses")
public class BusApiController {

    private final BusRepository busRepository;

    public BusApiController(BusRepository busRepository) {
        this.busRepository = busRepository;
    }

    @GetMapping
    public List<Bus> getAll() {
        return busRepository.findAll();
    }

    @PostMapping
    public Bus create(@RequestBody Bus bus) {
        bus.setId(null);
        return busRepository.save(bus);
    }

    @PutMapping("/{id}")
    public Bus update(@PathVariable Long id, @RequestBody Bus bus) {
        bus.setId(id);
        return busRepository.save(bus);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        busRepository.deleteById(id);
    }
}

