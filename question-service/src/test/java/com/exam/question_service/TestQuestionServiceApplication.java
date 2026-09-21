package com.exam.question_service;

import org.springframework.boot.SpringApplication;

public class TestQuestionServiceApplication {

	public static void main(String[] args) {
		SpringApplication.from(QuestionServiceApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
