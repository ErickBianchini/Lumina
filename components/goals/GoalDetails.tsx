import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, Minus, Plus, Trash2 } from "lucide-react";
import { getCategoryIcon, getCategoryColor } from "../../utils/transactionUtils";
import { useGoals } from "../../context/GoalContext";
import BottomNav from "../BottomNav";

const GoalDetails = () => {
  const { goalId } = useParams();
  const navigate = useNavigate();
  const { goals, updateGoal, deleteGoal } = useGoals();
  
  const goal = goals.find(g => g.id === Number(goalId));

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const updateGoalValue = (newValue: number) => {
    if (!goal) return;
    updateGoal(goal.id, { currentValue: Math.max(0, newValue) });
  };

  const addToGoal = () => {
    if (!goal) return;
    const newValue = goal.currentValue + 100; // Add R$ 100 fixed for simplicity
    updateGoalValue(Math.min(newValue, goal.targetValue));
  };

  const removeFromGoal = () => {
    if (!goal) return;
    const newValue = goal.currentValue - 100; // Remove R$ 100 fixed
    updateGoalValue(Math.max(newValue, 0));
  };
  
  const handleDelete = () => {
    if(confirm("Tem certeza que deseja excluir esta meta?")) {
        if(goal) deleteGoal(goal.id);
        navigate('/goals');
    }
  };

  if (!goal) {
    return (
      <div className="min-h-screen bg-background dark:bg-background-dark flex flex-col items-center justify-center">
        <p className="text-text-secondary dark:text-text-secondary-dark mb-4">Meta não encontrada</p>
        <button 
            onClick={() => navigate('/goals')}
            className="text-primary font-medium"
        >
            Voltar para metas
        </button>
      </div>
    );
  }

  const progressPercentage = Math.min((goal.currentValue / goal.targetValue) * 100, 100);

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24">
      <div className="container mx-auto md:ml-64 md:max-w-3xl lg:max-w-5xl px-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:py-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/goals')}>
              <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
            </button>
            <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">
              Detalhes da meta
            </h1>
          </div>
          <button 
            onClick={handleDelete}
            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>

        {/* Goal Image */}
        {goal.image && (
          <div className="mx-4 mb-6 rounded-2xl overflow-hidden shadow-sm">
            <img src={goal.image} alt={goal.title} className="w-full h-48 object-cover" />
          </div>
        )}

        {/* Goal Title */}
        <div className="mb-6 mx-4">
          <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark mb-2">
            {goal.title}
          </h2>
          {goal.category && (
            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(goal.category)}`}>
              {getCategoryIcon(goal.category)}
              {goal.category}
            </span>
          )}
        </div>

        {/* Progress Section */}
        <div className="mx-4 mb-6 bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark mb-4">
            Progresso
          </h3>
          <div className="flex justify-between items-center mb-4">
            <span className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
              R$ {formatCurrency(goal.currentValue)}
            </span>
            <span className="text-text-secondary dark:text-text-secondary-dark text-sm">
              de R$ {formatCurrency(goal.targetValue)}
            </span>
          </div>
          
          {/* Progress bar */}
          <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3 mb-4 overflow-hidden">
            <div 
              className="bg-primary h-3 rounded-full transition-all duration-500 ease-out" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          
          <p className="text-center text-sm text-text-secondary dark:text-text-secondary-dark">
            {progressPercentage.toFixed(1)}% da meta alcançada
          </p>
        </div>

        {/* Reminder Section - Static for now */}
        <div className="mx-4 mb-6 bg-white dark:bg-white/5 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
               <div className="w-2 h-2 rounded-full bg-current"></div>
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-text-primary dark:text-text-primary-dark">
                Definir lembrete
              </h3>
              <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                Pra você chegar lá mais rápido
              </p>
            </div>
            <ChevronLeft className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark rotate-180" />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mx-4 mb-8 flex gap-4">
          <button 
            onClick={removeFromGoal} 
            disabled={goal.currentValue <= 0}
            className="flex-1 bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-700 rounded-2xl py-4 px-6 flex items-center justify-center gap-2 text-text-primary dark:text-text-primary-dark font-medium hover:bg-gray-50 dark:hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <Minus className="w-5 h-5" />
            Retirar
          </button>
          <button 
            onClick={addToGoal} 
            disabled={goal.currentValue >= goal.targetValue}
            className="flex-1 bg-primary text-white rounded-2xl py-4 px-6 flex items-center justify-center gap-2 font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/30"
          >
            <Plus className="w-5 h-5" />
            Adicionar
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default GoalDetails;