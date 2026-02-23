"use client";

import React, { useState } from "react";
import { Plus, Eye, Pencil, Trash2, X, CheckSquare, AlertTriangle } from "lucide-react";

export default function QuizPage() {
    const [quizzes, setQuizzes] = useState([
        {
            id: 1,
            question: "What is the capital of France?",
            options: ["London", "Berlin", "Paris", "Madrid"],
            correctAnswer: "Paris",
            category: "Geography",
            attempts: "1,245",
            date: "2026-02-05",
            categoryColor: "bg-blue-100 text-blue-600"
        },
        {
            id: 2,
            question: "Which country won the FIFA World Cup 2022?",
            options: ["Brazil", "Argentina", "France", "Germany"],
            correctAnswer: "Argentina",
            category: "Sports",
            attempts: "2,156",
            date: "2026-02-03",
            categoryColor: "bg-purple-100 text-purple-600"
        },
        {
            id: 3,
            question: "What is the chemical symbol for Gold?",
            options: ["Ag", "Au", "Fe", "Cu"],
            correctAnswer: "Au",
            category: "Science",
            attempts: "982",
            date: "2026-02-01",
            categoryColor: "bg-emerald-100 text-emerald-600"
        }
    ]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [isViewMode, setIsViewMode] = useState(false);
    const [currentQuiz, setCurrentQuiz] = useState<any>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const handleAdd = () => {
        setIsEditMode(false);
        setIsViewMode(false);
        setCurrentQuiz({
            question: "",
            options: ["", "", "", ""],
            correctAnswer: "",
            category: "General",
            attempts: "0",
            categoryColor: "bg-blue-100 text-blue-600" // Default color
        });
        setIsModalOpen(true);
    };

    const handleEdit = (quiz: any) => {
        setIsEditMode(true);
        setIsViewMode(false);
        setCurrentQuiz({ ...quiz });
        setIsModalOpen(true);
    };

    const handleView = (quiz: any) => {
        setIsViewMode(true);
        setIsEditMode(false);
        setCurrentQuiz({ ...quiz });
        setIsModalOpen(true);
    };

    const handleDeleteClick = (id: number) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (deleteId) {
            setQuizzes(quizzes.filter(q => q.id !== deleteId));
            setDeleteId(null);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isViewMode) return;

        const date = new Date().toISOString().split('T')[0];
        if (isEditMode) {
            setQuizzes(quizzes.map(q => q.id === currentQuiz.id ? { ...currentQuiz, date } : q));
        } else {
            setQuizzes([...quizzes, { ...currentQuiz, id: Date.now(), date }]);
        }
        setIsModalOpen(false);
    };

    const handleOptionChange = (index: number, value: string) => {
        if (isViewMode) return;
        const newOptions = [...currentQuiz.options];
        newOptions[index] = value;
        setCurrentQuiz({ ...currentQuiz, options: newOptions });
    };

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">

            {/* Header */}
            <div className="flex items-center justify-between pt-2">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">
                        Quiz Management
                    </h1>
                    <p className="text-gray-500 mt-1 text-sm">
                        Create and manage quizzes for your users
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="flex items-center gap-2 bg-[#2563EB] text-white px-5 py-3 rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all active:scale-95 font-medium"
                >
                    <Plus size={18} strokeWidth={2.5} />
                    Add Quiz
                </button>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-[24px] shadow-card overflow-hidden border border-border/50">

                {/* Table Header */}
                <div className="grid grid-cols-5 px-6 py-4 bg-gray-50/50 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <div className="col-span-2">Question</div>
                    <div>Category</div>
                    <div className="text-center">Attempts</div>
                    <div className="text-right">Actions</div>
                </div>

                {/* Table Body */}
                <div className="divide-y divide-gray-100">
                    {quizzes.map((quiz) => (
                        <div key={quiz.id} className="grid grid-cols-5 items-center px-6 py-6 hover:bg-gray-50/50 transition-colors group">

                            {/* Question */}
                            <div className="col-span-2 pr-4">
                                <p className="font-semibold text-gray-800 leading-snug group-hover:text-primary transition-colors">
                                    {quiz.question}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Answer:</span>
                                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                                        {quiz.correctAnswer}
                                    </span>
                                </div>
                            </div>

                            {/* Category */}
                            <div>
                                <span className={`${quiz.categoryColor} px-3 py-1.5 rounded-lg text-xs font-bold inline-block`}>
                                    {quiz.category}
                                </span>
                            </div>

                            {/* Attempts */}
                            <div className="text-center font-bold text-gray-700">
                                {quiz.attempts}
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => handleView(quiz)}
                                    className="p-2 hover:bg-blue-50 text-[#2563EB] rounded-lg transition-all hover:scale-110 shadow-sm hover:shadow-blue-100"
                                    title="View Details"
                                >
                                    <Eye size={18} />
                                </button>
                                <button
                                    onClick={() => handleEdit(quiz)}
                                    className="p-2 hover:bg-green-50 text-[#16A34A] rounded-lg transition-all hover:scale-110 shadow-sm hover:shadow-green-100"
                                    title="Edit Question"
                                >
                                    <Pencil size={18} />
                                </button>
                                <button
                                    onClick={() => handleDeleteClick(quiz.id)}
                                    className="p-2 hover:bg-red-50 text-[#DC2626] rounded-lg transition-all hover:scale-110 shadow-sm hover:shadow-red-100"
                                    title="Delete Question"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                        </div>
                    ))}
                </div>
            </div>

            {/* Add/Edit/View Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[24px] p-8 max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">
                                {isViewMode ? "Quiz Details" : isEditMode ? "Edit Quiz Question" : "Add New Quiz Question"}
                            </h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Question */}
                            <div>
                                <label className="text-sm font-bold text-gray-800 block mb-2">Question</label>
                                {isViewMode ? (
                                    <div className="bg-gray-50 border border-gray-100 rounded-[16px] py-4 px-6 text-gray-700 font-medium">
                                        {currentQuiz.question}
                                    </div>
                                ) : (
                                    <textarea
                                        value={currentQuiz?.question || ""}
                                        onChange={(e) => setCurrentQuiz({ ...currentQuiz, question: e.target.value })}
                                        placeholder="Enter your question here..."
                                        rows={3}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-[16px] py-3 px-4 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium resize-none"
                                        required
                                    />
                                )}
                            </div>

                            {/* Category */}
                            <div>
                                <label className="text-sm font-bold text-gray-800 block mb-2">Category</label>
                                {isViewMode ? (
                                    <div className="bg-gray-50 border border-gray-100 rounded-[16px] py-4 px-6 text-gray-700 font-medium">
                                        {currentQuiz.category}
                                    </div>
                                ) : (
                                    <select
                                        value={currentQuiz?.category || "General"}
                                        onChange={(e) => setCurrentQuiz({ ...currentQuiz, category: e.target.value })}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-[16px] py-3 px-4 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                                    >
                                        <option value="General">General</option>
                                        <option value="Geography">Geography</option>
                                        <option value="Sports">Sports</option>
                                        <option value="Science">Science</option>
                                        <option value="History">History</option>
                                        <option value="Art">Art</option>
                                    </select>
                                )}
                            </div>

                            {/* Options */}
                            <div className="space-y-4">
                                <label className="text-sm font-bold text-gray-800 block">Options</label>
                                {currentQuiz?.options?.map((option: string, index: number) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500 text-sm flex-shrink-0">
                                            {String.fromCharCode(65 + index)}
                                        </div>
                                        {isViewMode ? (
                                            <div className={`flex-1 border rounded-[16px] py-3 px-4 font-medium ${currentQuiz.correctAnswer === option && option !== ""
                                                    ? "bg-green-50 border-green-200 text-green-700"
                                                    : "bg-gray-50 border-gray-100 text-gray-600"
                                                }`}>
                                                {option}
                                                {currentQuiz.correctAnswer === option && option !== "" && (
                                                    <span className="float-right text-xs font-bold uppercase tracking-wider text-green-600 mt-0.5 ml-2">Correct Answer</span>
                                                )}
                                            </div>
                                        ) : (
                                            <>
                                                <input
                                                    type="text"
                                                    value={option}
                                                    onChange={(e) => handleOptionChange(index, e.target.value)}
                                                    placeholder={`Option ${index + 1}`}
                                                    className="flex-1 bg-gray-50 border border-gray-100 rounded-[16px] py-3 px-4 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                                                    required
                                                />
                                                <input
                                                    type="radio"
                                                    name="correctAnswer"
                                                    checked={currentQuiz.correctAnswer === option && option !== ""}
                                                    onChange={() => setCurrentQuiz({ ...currentQuiz, correctAnswer: option })}
                                                    className="w-5 h-5 accent-[#2563EB] cursor-pointer"
                                                    disabled={!option}
                                                />
                                            </>
                                        )}
                                    </div>
                                ))}
                                {!isViewMode && (
                                    <p className="text-xs text-gray-400 font-medium pl-11">Select the radio button next to the correct answer.</p>
                                )}
                            </div>

                            {!isViewMode && (
                                <div className="pt-4">
                                    <button type="submit" className="w-full bg-[#2563EB] text-white py-4 rounded-[16px] font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30">
                                        {isEditMode ? "Update Question" : "Create Question"}
                                    </button>
                                </div>
                            )}

                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[24px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
                        <button
                            onClick={() => setDeleteId(null)}
                            className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6 mx-auto">
                            <AlertTriangle size={32} strokeWidth={2.5} />
                        </div>

                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete Quiz Question</h3>
                            <p className="text-gray-500 font-medium leading-relaxed">
                                Are you sure you want to delete this specific question?<br />
                                This cannot be undone.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setDeleteId(null)}
                                className="flex-1 py-3.5 border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all bg-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 py-3.5 bg-[#DC2626] text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-500/20"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
