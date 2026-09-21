package com.exam.question_service.controller;

import com.exam.question_service.entity.Question;
import com.exam.question_service.service.QuestionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/questions")
public class QuestionController {

    private final QuestionService service;

    public QuestionController(QuestionService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Question> create(
            @RequestBody Question question) {

        return ResponseEntity.ok(
                service.create(question)
        );
    }

    @GetMapping
    public ResponseEntity<List<Question>> getAll() {

        return ResponseEntity.ok(
                service.getAll()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Question> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                service.getById(id)
        );
    }

    @GetMapping("/exam/{examId}")
    public ResponseEntity<List<Question>> getByExam(
            @PathVariable Long examId) {

        return ResponseEntity.ok(
                service.getByExam(examId)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Question> update(
            @PathVariable Long id,
            @RequestBody Question question) {

        return ResponseEntity.ok(
                service.update(id, question)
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