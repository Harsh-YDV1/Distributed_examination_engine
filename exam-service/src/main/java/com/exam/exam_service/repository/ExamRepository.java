package com.exam.exam_service.repository;

import com.exam.exam_service.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {

    List<Exam> findByCreatedBy(String createdBy);

    List<Exam> findByStatus(String status);
}