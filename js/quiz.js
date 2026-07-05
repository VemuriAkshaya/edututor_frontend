// EduTutor AI Quiz Generator Controller

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user) return; // Protected by auth.js redirect

    // Subject List
    const subjects = [
        'Mathematics',
        'Python',
        'Java',
        'DBMS',
        'Data Structures',
        'Machine Learning',
        'Operating Systems',
        'Computer Networks'
    ];

    // Static Question Pool for Common Subjects
    const staticQuestionPool = {
        'Python': {
            'default': [
                {
                    q: "What is the correct way to initialize a class inheritance in Python?",
                    options: [
                        "class Child(Parent):",
                        "class Child inherits Parent:",
                        "class Child extends Parent:",
                        "class Child implements Parent:"
                    ],
                    correct: 0,
                    explanation: "In Python, inheritance is declared by placing the parent class name in parentheses after the child class name, e.g., class Child(Parent):."
                },
                {
                    q: "Which keyword is used to create a function in Python?",
                    options: ["function", "void", "def", "func"],
                    correct: 2,
                    explanation: "The 'def' keyword is used to define functions in Python."
                },
                {
                    q: "What is the output of print(2 ** 3) in Python?",
                    options: ["6", "8", "9", "5"],
                    correct: 1,
                    explanation: "The double asterisk '**' operator is used for exponentiation in Python. 2 raised to power 3 is 8."
                },
                {
                    q: "Which data structure in Python is mutable and defined with square brackets?",
                    options: ["Tuple", "List", "Dictionary", "Set"],
                    correct: 1,
                    explanation: "Lists in Python are mutable sequences, defined using square brackets: []."
                },
                {
                    q: "How do you add an element to the end of a list in Python?",
                    options: ["list.add(x)", "list.insert(x)", "list.append(x)", "list.push(x)"],
                    correct: 2,
                    explanation: "The append() method adds an item to the end of an existing Python list."
                }
            ],
            'OOP': [
                {
                    q: "What is the purpose of the '__init__' method in Python classes?",
                    options: [
                        "To initialize class attributes when creating a new instance.",
                        "To delete a class instance from memory.",
                        "To represent class elements in string formats.",
                        "To implement polymorphism functions."
                    ],
                    correct: 0,
                    explanation: "The '__init__' method serves as the class constructor in Python. It runs automatically when a new object is instantiated to set up initial state."
                },
                {
                    q: "In Python OOP, how do you refer to parent class elements from within a child class?",
                    options: ["parent()", "super()", "self.base()", "base()"],
                    correct: 1,
                    explanation: "The super() function returns a proxy object that delegates method calls to a parent or sibling class."
                },
                {
                    q: "What is encapsulation in Object-Oriented Programming?",
                    options: [
                        "Creating multiple subclasses from a single class.",
                        "Defining methods with identical names but different signatures.",
                        "Restricting direct access to some of an object's components (data hiding).",
                        "Instantiating multiple variables inside constructor bodies."
                    ],
                    correct: 2,
                    explanation: "Encapsulation restricts direct access to object attributes and methods, protecting state integrity and preventing outer modifications."
                },
                {
                    q: "How is a private attribute represented inside a Python class definition?",
                    options: [
                        "Using a double underscore prefix (e.g. __private_attr)",
                        "Using the 'private' keyword prefix (e.g. private private_attr)",
                        "Using a trailing dollar symbol (e.g. private_attr$)",
                        "Wrapping attributes in square parenthetical arrays"
                    ],
                    correct: 0,
                    explanation: "Python enforces data-mangling for private variables by prefixing names with double underscores (e.g., __attribute)."
                },
                {
                    q: "Which OOP concept represents the ability of different classes to respond to the same message/method call in different ways?",
                    options: ["Inheritance", "Polymorphism", "Encapsulation", "Abstraction"],
                    correct: 1,
                    explanation: "Polymorphism allows different objects to implement methods with the same name in their own unique ways."
                }
            ]
        },
        'DBMS': {
            'default': [
                {
                    q: "Which SQL command is used to retrieve data from a relational database?",
                    options: ["GET", "SELECT", "EXTRACT", "QUERY"],
                    correct: 1,
                    explanation: "The SELECT statement is the standard command used to query and retrieve fields from database tables."
                },
                {
                    q: "What does the 'ACID' acronym stand for in Database Management Systems?",
                    options: [
                        "Atomicity, Consistency, Isolation, Durability",
                        "Accuracy, Consistency, Integration, Database",
                        "Algorithm, Complexity, Isolation, Dependency",
                        "Atomicity, Concurrency, Indexing, Distribution"
                    ],
                    correct: 0,
                    explanation: "ACID describes the standard properties of transactional integrity: Atomicity, Consistency, Isolation, and Durability."
                },
                {
                    q: "Which SQL Join returns all rows when there is a match in either left or right table records?",
                    options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"],
                    correct: 3,
                    explanation: "FULL OUTER JOIN combines the results of both LEFT and RIGHT joins, showing all matched and unmatched records."
                },
                {
                    q: "What is a Primary Key in database table design?",
                    options: [
                        "A key that can accept duplicate entries but not null fields.",
                        "A column or set of columns that uniquely identifies each row in a table.",
                        "A key that references the primary keys of sibling tables.",
                        "The first column populated inside table structures."
                    ],
                    correct: 1,
                    explanation: "A Primary Key uniquely identifies rows. It must contain unique values and cannot contain NULL values."
                },
                {
                    q: "Which normal form deals with eliminating transitive functional dependencies?",
                    options: ["1NF", "2NF", "3NF", "BCNF"],
                    correct: 2,
                    explanation: "Third Normal Form (3NF) requires a relation to be in 2NF, and no non-prime attribute should be transitively dependent on the primary key."
                }
            ]
        },
        'Operating Systems': {
            'default': [
                {
                    q: "What is a 'deadlock' in operating systems multitasking?",
                    options: [
                        "A condition where a thread crashes due to memory overflow leaks.",
                        "A situation where two or more processes are blocked forever, each waiting for resources held by the other.",
                        "A scheduling algorithm that prevents CPU overloading.",
                        "The time when a system locks up and reboots."
                    ],
                    correct: 1,
                    explanation: "Deadlock occurs when processes get stuck in circular waits, unable to progress because resources they need are locked by other waiting processes."
                },
                {
                    q: "Which CPU scheduling algorithm is non-preemptive and schedules processes based on arrival time?",
                    options: ["Round Robin", "Shortest Job First (SJF)", "First-Come, First-Served (FCFS)", "Priority Scheduling"],
                    correct: 2,
                    explanation: "FCFS schedules incoming processes in strict order of their arrival. It is simple but can lead to convoy effects."
                },
                {
                    q: "What is the purpose of 'virtual memory' inside operating systems?",
                    options: [
                        "To run execution threads virtually without actual processors.",
                        "To map hardware addresses to visual screen modules.",
                        "To simulate physical RAM space by utilizing hard disk storage blocks.",
                        "To scan files for system malware segments."
                    ],
                    correct: 2,
                    explanation: "Virtual memory maps process logical addresses to physical space, allowing programs to execute even if RAM is smaller than their total allocation."
                },
                {
                    q: "Which scheduling algorithm uses time slices (quanta) to cycle through active processes?",
                    options: ["FCFS", "Round Robin", "Shortest Remaining Time Next", "Priority Queue"],
                    correct: 1,
                    explanation: "Round Robin divides CPU time into small quantums, cycling through threads in a queue to guarantee responsive multitasking."
                },
                {
                    q: "What is page fault inside memory paging architectures?",
                    options: [
                        "A physical crack on memory boards.",
                        "An error caused when a program refers to an address space that is not loaded in physical RAM.",
                        "An allocation failure due to circular page references.",
                        "A corruption on database storage sectors."
                    ],
                    correct: 1,
                    explanation: "A page fault occurs when the hardware MMU detects that the page referenced by a process is not currently present in RAM page frames, triggering disk loads."
                }
            ]
        }
    };

    // State parameters
    let activeQuizQuestions = [];
    let currentQuestionIndex = 0;
    let selectedAnswers = [];
    let timerInterval = null;
    let secondsRemaining = 0;
    let isReviewMode = false;

    // DOM References
    const configView = document.getElementById('quiz-config-view');
    const activeView = document.getElementById('quiz-active-view');
    const subjectSearchInput = document.getElementById('subject-search-input');
    const subjectDropdownList = document.getElementById('subject-dropdown-list');
    const topicInput = document.getElementById('topic-input');
    const numQuestionsSelect = document.getElementById('num-questions-select');
    const genForm = document.getElementById('quiz-generation-form');

    // Loading overlay refs
    const genLoaderOverlay = document.getElementById('generation-loading-overlay');
    const genLoaderTitle = document.getElementById('generation-loading-title');
    const genLoaderDesc = document.getElementById('generation-loading-desc');

    // Active Quiz refs
    const activeQuizTitle = document.getElementById('active-quiz-title');
    const currentQuestionNumEl = document.getElementById('current-question-num');
    const totalQuestionsNumEl = document.getElementById('total-questions-num');
    const timerValueEl = document.getElementById('timer-value');
    const timerWrapper = document.getElementById('timer-wrapper');
    const quizProgressFill = document.getElementById('quiz-progress-fill');
    const questionTextEl = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const explanationBox = document.getElementById('explanation-box');
    const explanationTextEl = document.getElementById('explanation-text');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    // Score Modal refs
    const scoreModal = document.getElementById('score-modal');
    const finalScoreEl = document.getElementById('final-score');
    const correctCountEl = document.getElementById('correct-count');
    const wrongCountEl = document.getElementById('wrong-count');
    const scoreModalFeedback = document.getElementById('score-modal-feedback-text');
    const reviewBtn = document.getElementById('review-btn');
    const generateNewBtn = document.getElementById('generate-new-btn');

    // 1. Setup Searchable Dropdown
    function initSearchableDropdown() {
        if (!subjectSearchInput || !subjectDropdownList) return;

        // Render options initially
        renderDropdownOptions(subjects);

        // Toggle list on search input click/focus
        subjectSearchInput.addEventListener('focus', () => {
            subjectDropdownList.classList.add('show');
        });

        // Click outside closes dropdown
        document.addEventListener('click', (e) => {
            if (!subjectSearchInput.contains(e.target) && !subjectDropdownList.contains(e.target)) {
                subjectDropdownList.classList.remove('show');
            }
        });

        // Filter list as student types
        subjectSearchInput.addEventListener('input', () => {
            const query = subjectSearchInput.value.toLowerCase().trim();
            const filtered = subjects.filter(sub => sub.toLowerCase().includes(query));
            renderDropdownOptions(filtered);
            subjectDropdownList.classList.add('show');
        });
    }

    function renderDropdownOptions(itemsList) {
        subjectDropdownList.innerHTML = '';
        if (itemsList.length === 0) {
            const emptyOption = document.createElement('div');
            emptyOption.className = 'dropdown-option';
            emptyOption.style.color = 'var(--text-muted)';
            emptyOption.style.fontStyle = 'italic';
            emptyOption.textContent = 'No matching subject found';
            subjectDropdownList.appendChild(emptyOption);
            return;
        }

        itemsList.forEach(subject => {
            const option = document.createElement('div');
            option.className = 'dropdown-option';
            option.textContent = subject;
            option.addEventListener('click', () => {
                subjectSearchInput.value = subject;
                subjectDropdownList.classList.remove('show');
                // Auto trigger select
                subjectSearchInput.dispatchEvent(new Event('change'));
            });
            subjectDropdownList.appendChild(option);
        });
    }

    // 2. Handle Generation Form Submit
    if (genForm) {
        genForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const subject = subjectSearchInput.value.trim();
            const topic = topicInput.value.trim();
            const count = parseInt(numQuestionsSelect.value);

            if (!subjects.includes(subject)) {
                // Ensure selection matches list or confirm customization
                showToast("Adding custom subject. EduTutor AI will adapt.", "info");
            }

            triggerSteppedLoading(subject, topic, count);
        });
    }

    // 3. Simulated Stepped Loading Overlay
    function triggerSteppedLoading(subject, topic, count) {
        if (!genLoaderOverlay) return;

        genLoaderOverlay.classList.add('show');
        document.body.style.overflow = 'hidden'; // lock scrolling

        const steps = [
            { t: "Analyzing Topic", d: `Connecting to EduTutor AI models for ${subject}...` },
            { t: "Generating Questions", d: `Formulating ${count} customized questions on "${topic}"...` },
            { t: "Crafting Distractors", d: "Constructing multiple-choice options and smart distractors..." },
            { t: "Setting Up Keys", d: "Validating logical answer keys and explanations..." },
            { t: "Initializing Quiz", d: "Configuring timers and assembling cards..." }
        ];

        let currentStep = 0;
        
        const stepInterval = setInterval(() => {
            currentStep++;
            if (currentStep < steps.length) {
                genLoaderTitle.textContent = steps[currentStep].t;
                genLoaderDesc.textContent = steps[currentStep].d;
            } else {
                clearInterval(stepInterval);
                // Complete loading, start quiz
                genLoaderOverlay.classList.remove('show');
                document.body.style.overflow = ''; // unlock scrolling
                
                // Switch views
                configView.style.display = 'none';
                activeView.style.display = 'block';

                startQuizAssessment(subject, topic, count);
            }
        }, 700); // 700ms * 5 steps = ~3.5 seconds loading simulation
    }

    // 4. Generate Questions Engine
    function startQuizAssessment(subject, topic, count) {
        isReviewMode = false;
        explanationBox.style.display = 'none';
        currentQuestionIndex = 0;

        // Reset timer wrapper class
        if (timerWrapper) timerWrapper.className = 'quiz-timer';

        // 1. Generate/Retrieve Questions List
        activeQuizQuestions = generateQuizQuestions(subject, topic, count);
        selectedAnswers = Array(activeQuizQuestions.length).fill(null);

        // 2. Update Quiz Card details
        activeQuizTitle.innerHTML = `<i class="fas fa-sparkles" style="color: var(--warning-color); margin-right: 8px;"></i> ${subject} - ${topic}`;
        if (totalQuestionsNumEl) totalQuestionsNumEl.textContent = activeQuizQuestions.length;

        // 3. Setup Assessment Timer (30s per question)
        secondsRemaining = count * 30;
        updateTimerDisplay();
        startQuizTimer();

        // 4. Render First Question Card
        loadActiveQuestion();
    }

    function generateQuizQuestions(subject, topic, count) {
        let pool = [];

        // Check if we have pre-written static questions for this combination
        const subKey = Object.keys(staticQuestionPool).find(k => k.toLowerCase() === subject.toLowerCase());
        if (subKey) {
            const topicKey = Object.keys(staticQuestionPool[subKey]).find(k => k.toLowerCase() === topic.toLowerCase());
            if (topicKey) {
                pool = staticQuestionPool[subKey][topicKey];
            } else {
                pool = staticQuestionPool[subKey]['default'];
            }
        }

        // If pool is empty or insufficient, generate template questions dynamically
        let outputQuestions = [];
        if (pool.length > 0) {
            // Shuffle and slice from static pool
            const shuffledPool = [...pool].sort(() => 0.5 - Math.random());
            outputQuestions = shuffledPool.slice(0, Math.min(count, shuffledPool.length));
        }

        // Fallback generator if we still need more questions
        while (outputQuestions.length < count) {
            const index = outputQuestions.length + 1;
            const fallbackQ = generateSingleTemplateQuestion(subject, topic, index);
            outputQuestions.push(fallbackQ);
        }

        return outputQuestions;
    }

    function generateSingleTemplateQuestion(subject, topic, index) {
        const templates = [
            {
                q: `Which of the following best describes the primary objective of using **${topic}** in **${subject}**?`,
                options: [
                    "To minimize runtime complexity and decrease memory utilization.",
                    "To establish structural encapsulation models inside code arrays.",
                    "To automate process scheduler algorithms within active threads.",
                    "To support standard database normalization integrity constants."
                ],
                correct: 0,
                explanation: `The primary objective of using ${topic} within ${subject} is to optimize overall system design, improving execution speeds and reducing memory footprints.`
            },
            {
                q: `In the context of **${subject}**, what is a common challenge associated with implementing **${topic}**?`,
                options: [
                    "Increased integration dependencies and architectural complexity.",
                    "Limited scalability across large database clusters.",
                    "Incompatibility with modern relational query languages.",
                    "High susceptibility to memory leakage and stack overflows."
                ],
                correct: 0,
                explanation: `Implementing ${topic} commonly raises code complexity and dependencies, requiring careful planning in ${subject} frameworks.`
            },
            {
                q: `Which of the following is a key advantage of utilizing **${topic}** under standard **${subject}** operations?`,
                options: [
                    "It improves modularity, making code easier to read and maintain.",
                    "It eliminates functional dependencies in database schemas.",
                    "It provides constant time O(1) searches for complex data blocks.",
                    "It isolates background thread cycles from database lock conflicts."
                ],
                correct: 0,
                explanation: `A significant advantage of ${topic} is code modularity. It structures ${subject} elements to ensure code blocks remain maintainable.`
            },
            {
                q: `What is the output behavior if a student references **${topic}** improperly inside a **${subject}** system?`,
                options: [
                    "It generates compile-time errors or unexpected structural behaviors.",
                    "It forces system processors to transition into infinite circular loops.",
                    "It triggers database transaction deadlocks automatically.",
                    "It maps memory logical sectors directly to hardware page registers."
                ],
                correct: 0,
                explanation: `Improper declarations of ${topic} inside ${subject} projects result in system errors, syntax anomalies, or logical crashes during execution.`
            },
            {
                q: `Under standard paradigms in **${subject}**, which definition best explains the role of **${topic}**?`,
                options: [
                    "An architectural component designed to isolate functions and aggregate parameters.",
                    "A scheduling framework regulating multi-threaded process registers.",
                    "A schema normalization index optimizing query executions.",
                    "A data validation constraint avoiding SQL injections."
                ],
                correct: 0,
                explanation: `${topic} serves as a foundational component inside ${subject}, organizing logic flows and coordinating sub-elements cleanly.`
            }
        ];

        // Pick template based on index, or shuffle options to make it feel fresh
        const baseTemp = templates[(index - 1) % templates.length];
        
        // Dynamic shuffling of options to prevent repetitive correct keys
        const optionsWithIndices = baseTemp.options.map((opt, idx) => ({ text: opt, originalIdx: idx }));
        const shuffledOptions = [...optionsWithIndices].sort(() => 0.5 - Math.random());
        
        const finalOptions = shuffledOptions.map(item => item.text);
        const correctIdx = shuffledOptions.findIndex(item => item.originalIdx === baseTemp.correct);

        return {
            q: baseTemp.q,
            options: finalOptions,
            correct: correctIdx,
            explanation: baseTemp.explanation
        };
    }

    // 5. Render active question card
    function loadActiveQuestion() {
        const question = activeQuizQuestions[currentQuestionIndex];

        // 1. Text elements
        if (questionTextEl) questionTextEl.innerHTML = question.q;
        if (currentQuestionNumEl) currentQuestionNumEl.textContent = currentQuestionIndex + 1;

        // 2. Progress fill
        if (quizProgressFill) {
            const percent = ((currentQuestionIndex + 1) / activeQuizQuestions.length) * 100;
            quizProgressFill.style.width = `${percent}%`;
        }

        // 3. Render MCQ Options containing radio buttons
        if (optionsContainer) {
            optionsContainer.innerHTML = '';
            
            question.options.forEach((optText, idx) => {
                const optionItem = document.createElement('label');
                optionItem.className = 'option-item';
                
                // Checked logic
                const isSelected = selectedAnswers[currentQuestionIndex] === idx;
                if (isSelected) {
                    optionItem.classList.add('selected');
                }

                // Add classes for review mode
                if (isReviewMode) {
                    optionItem.style.pointerEvents = 'none'; // Lock selections
                    if (idx === question.correct) {
                        optionItem.classList.add('correct');
                    } else if (isSelected) {
                        optionItem.classList.add('incorrect');
                    }
                }

                // Custom radio input
                const radioInput = document.createElement('input');
                radioInput.type = 'radio';
                radioInput.name = `quiz-choice-${currentQuestionIndex}`;
                radioInput.value = idx;
                radioInput.checked = isSelected;
                if (isReviewMode) radioInput.disabled = true;

                // Option select listener
                if (!isReviewMode) {
                    radioInput.addEventListener('change', () => {
                        selectQuizOption(idx);
                    });
                }

                // Custom options circle letter marker (A, B, C, D)
                const marker = document.createElement('span');
                marker.className = 'option-marker';
                marker.textContent = String.fromCharCode(65 + idx); // A, B, C, D

                const textSpan = document.createElement('span');
                textSpan.textContent = optText;

                optionItem.appendChild(radioInput);
                optionItem.appendChild(marker);
                optionItem.appendChild(textSpan);

                optionsContainer.appendChild(optionItem);
            });
        }

        // 4. Review mode explanation details
        if (isReviewMode) {
            explanationBox.style.display = 'block';
            explanationTextEl.textContent = question.explanation;
        } else {
            explanationBox.style.display = 'none';
        }

        // 5. Update nav controls
        if (prevBtn) {
            prevBtn.disabled = currentQuestionIndex === 0;
        }

        if (nextBtn) {
            if (currentQuestionIndex === activeQuizQuestions.length - 1) {
                if (isReviewMode) {
                    nextBtn.innerHTML = 'Close Review <i class="fas fa-times-circle"></i>';
                } else {
                    nextBtn.innerHTML = 'Submit Quiz <i class="fas fa-check-circle"></i>';
                }
            } else {
                nextBtn.innerHTML = 'Next Question <i class="fas fa-arrow-right"></i>';
            }
        }
    }

    function selectQuizOption(optionIdx) {
        selectedAnswers[currentQuestionIndex] = optionIdx;
        
        // Re-render selections
        const items = optionsContainer.querySelectorAll('.option-item');
        items.forEach((item, idx) => {
            if (idx === optionIdx) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }

    // 6. Navigation Buttons Triggers
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentQuestionIndex > 0) {
                currentQuestionIndex--;
                loadActiveQuestion();
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentQuestionIndex === activeQuizQuestions.length - 1) {
                if (isReviewMode) {
                    // Close review mode, return to config page
                    resetQuizView();
                } else {
                    // Submit Quiz
                    submitQuizAssessment();
                }
            } else {
                currentQuestionIndex++;
                loadActiveQuestion();
            }
        });
    }

    // 7. Timer Mechanics
    function startQuizTimer() {
        if (timerInterval) clearInterval(timerInterval);

        timerInterval = setInterval(() => {
            secondsRemaining--;
            updateTimerDisplay();

            if (secondsRemaining <= 15) {
                if (timerWrapper) timerWrapper.classList.add('urgent');
            }

            if (secondsRemaining <= 0) {
                clearInterval(timerInterval);
                showToast("Time expired! Submitting assessment automatically.", "warning");
                submitQuizAssessment();
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        if (!timerValueEl) return;
        const mins = Math.floor(secondsRemaining / 60);
        const secs = secondsRemaining % 60;
        timerValueEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // 8. Submit Quiz Logic
    function submitQuizAssessment() {
        if (timerInterval) clearInterval(timerInterval);

        let correct = 0;
        let wrong = 0;

        activeQuizQuestions.forEach((q, idx) => {
            if (selectedAnswers[idx] === q.correct) {
                correct++;
            } else {
                wrong++;
            }
        });

        const percent = Math.round((correct / activeQuizQuestions.length) * 100);

        // Store attempt record in history array
        const historyKey = `quizHistory_${user.name}`;
        const existingHistory = JSON.parse(localStorage.getItem(historyKey)) || [];

        const newRecord = {
            subject: subjectSearchInput.value.trim(),
            topic: topicInput.value.trim(),
            score: correct,
            total: activeQuizQuestions.length,
            percentage: percent,
            date: new Date().toISOString()
        };

        existingHistory.push(newRecord);
        localStorage.setItem(historyKey, JSON.stringify(existingHistory));

        // Display Score summary on Modal
        if (finalScoreEl) finalScoreEl.textContent = `${percent}%`;
        if (correctCountEl) correctCountEl.textContent = correct;
        if (wrongCountEl) wrongCountEl.textContent = wrong;

        // Custom feedbacks depending on threshold scores
        if (scoreModalFeedback) {
            if (percent >= 80) {
                scoreModalFeedback.textContent = "Outstanding job! You have fully mastered this topic! Keep it up!";
            } else if (percent >= 50) {
                scoreModalFeedback.textContent = "Good job! You've got the basics down. Review the solutions below to improve further.";
            } else {
                scoreModalFeedback.textContent = "Don't worry! Review the correct solutions below and try generating another quiz to learn.";
            }
        }

        // Color badge thresholds
        const scoreIcon = document.getElementById('score-modal-icon');
        if (scoreIcon) {
            if (percent >= 80) {
                scoreIcon.style.backgroundColor = 'var(--success-light)';
                scoreIcon.style.color = 'var(--success-color)';
                scoreIcon.innerHTML = '<i class="fas fa-award"></i>';
            } else if (percent >= 50) {
                scoreIcon.style.backgroundColor = 'var(--primary-light)';
                scoreIcon.style.color = 'var(--primary-color)';
                scoreIcon.innerHTML = '<i class="fas fa-graduation-cap"></i>';
            } else {
                scoreIcon.style.backgroundColor = 'var(--error-light)';
                scoreIcon.style.color = 'var(--error-color)';
                scoreIcon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
            }
        }

        // Show popup
        if (scoreModal) {
            scoreModal.classList.add('show');
        }
    }

    // 9. Solution Review Actions
    if (reviewBtn) {
        reviewBtn.addEventListener('click', () => {
            if (scoreModal) scoreModal.classList.remove('show');
            isReviewMode = true;
            currentQuestionIndex = 0;
            loadActiveQuestion();
        });
    }

    // Restart/New Quiz Setup
    if (generateNewBtn) {
        generateNewBtn.addEventListener('click', () => {
            if (scoreModal) scoreModal.classList.remove('show');
            resetQuizView();
        });
    }

    function resetQuizView() {
        activeView.style.display = 'none';
        configView.style.display = 'block';
        
        // Reset form inputs
        if (topicInput) topicInput.value = '';
        if (subjectSearchInput) subjectSearchInput.value = '';
    }

    // Initialize triggers
    initSearchableDropdown();
});
