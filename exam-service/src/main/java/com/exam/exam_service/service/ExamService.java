package com.exam.exam_service.service;

import com.exam.exam_service.entity.Exam;
import com.exam.exam_service.repository.ExamRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExamService {

    private final ExamRepository repo;

    public ExamService(ExamRepository repo) {
        this.repo = repo;
    }

    public Exam create(Exam exam) {

        if (exam.getStatus() == null || exam.getStatus().isBlank()) {
            exam.setStatus("DRAFT");
        }

        return repo.save(exam);
    }

    public List<Exam> getAll() {
        return repo.findAll();
    }

    public Exam getById(Long id) {

        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
    }

    public List<Exam> getByTeacher(String email) {
        return repo.findByCreatedBy(email);
    }

    public List<Exam> getPublished() {
        return repo.findByStatus("PUBLISHED");
    }

    public Exam update(Long id, Exam exam) {

        Exam e = getById(id);

        e.setTitle(exam.getTitle());
        e.setDescription(exam.getDescription());
        e.setDuration(exam.getDuration());

        if (exam.getStatus() != null &&
            !exam.getStatus().isBlank()) {
            e.setStatus(exam.getStatus());
        }

        return repo.save(e);
    }

    public String delete(Long id) {

        if (!repo.existsById(id)) {
            return "Exam not found";
        }

        repo.deleteById(id);

        return "Exam deleted";
    }
}