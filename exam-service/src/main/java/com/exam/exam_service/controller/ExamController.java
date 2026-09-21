package com.exam.exam_service.controller;

import com.exam.exam_service.entity.Exam;
import com.exam.exam_service.service.ExamService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/exams")
public class ExamController {

    private final ExamService service;

    public ExamController(ExamService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Exam> create(
            @RequestBody Exam exam) {

        return ResponseEntity.ok(
                service.create(exam)
        );
    }

    @GetMapping
    public ResponseEntity<List<Exam>> getAll() {

        return ResponseEntity.ok(
                service.getAll()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Exam> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                service.getById(id)
        );
    }

    @GetMapping("/teacher/{email}")
    public ResponseEntity<List<Exam>> getByTeacher(
            @PathVariable String email) {

        return ResponseEntity.ok(
                service.getByTeacher(email)
        );
    }

    @GetMapping("/published")
    public ResponseEntity<List<Exam>> getPublished() {

        return ResponseEntity.ok(
                service.getPublished()
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Exam> update(
            @PathVariable Long id,
            @RequestBody Exam exam) {

        return ResponseEntity.ok(
                service.update(id, exam)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                service.delete(id)
        );
    }
}