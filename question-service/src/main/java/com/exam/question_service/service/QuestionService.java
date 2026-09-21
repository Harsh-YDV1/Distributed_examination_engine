package com.exam.question_service.service;

import com.exam.question_service.entity.Question;
import com.exam.question_service.repository.QuestionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuestionService {

    private final QuestionRepository repo;

    public QuestionService(QuestionRepository repo) {
        this.repo = repo;
    }

    public Question create(Question question) {
        return repo.save(question);
    }

    public List<Question> getAll() {
        return repo.findAll();
    }

    public Question getById(Long id) {

        return repo.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Question not found"));
    }

    public List<Question> getByExam(Long examId) {
        return repo.findByExamId(examId);
    }

    public Question update(Long id, Question question) {

        Question q = getById(id);

        q.setExamId(question.getExamId());
        q.setQuestionText(question.getQuestionText());
        q.setOptionA(question.getOptionA());
        q.setOptionB(question.getOptionB());
        q.setOptionC(question.getOptionC());
        q.setOptionD(question.getOptionD());
        q.setCorrectAnswer(question.getCorrectAnswer());
        q.setMarks(question.getMarks());

        return repo.save(q);
    }

    public String delete(Long id) {

        if (!repo.existsById(id)) {
            return "Question not found";
        }

        repo.deleteById(id);

        return "Question deleted";
    }
}