import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Eye, MoreVertical, Edit, Trash } from "lucide-react";
import { getCategoryIcon, getCategoryColor } from "../../utils/transactionUtils";
import { useGoals } from "../../context/GoalContext";
import CreateGoalDialog from "./CreateGoalDialog";

const Goals = () => {
  const navigate = useNavigate();
  const { goals, deleteGoal, addGoal } = useGoals();
  const [activeTab, setActiveTab] = useState("Metas ativas");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);

  const activeGoals = goals.filter(goal => goal.currentValue < goal.targetValue);
  const completedGoals = goals.filter(goal => goal.currentValue >= goal.targetValue);
  
  const totalGoalsValue = goals.reduce((sum, goal) => sum + goal.currentValue, 0);
  const totalTargetsValue = goals.reduce((sum, goal) => sum + goal.targetValue, 0);

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleCreateGoal = (data: any) => {
    addGoal(data);
    setIsDialogOpen(false);
  };

  const toggleDropdown = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm("Tem certeza que deseja excluir esta meta?")) {
      deleteGoal(id);
    }
    setOpenDropdownId(null);
  };

  const handleEdit = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    // For now we just close, full edit functionality would require an update dialog
    console.log("Edit goal", id);
    setOpenDropdownId(null);
  };

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-6 flex flex-col font-sans" onClick={() => setOpenDropdownId(null)}>
      <div className="container mx-auto md:ml-64 md:max-w-3xl lg:max-w-5xl px-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:py-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/menu')}>
              <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
            </button>
            <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">
              Minhas metas
            </h1>
          </div>
          <button onClick={() => setIsDialogOpen(true)} className="p-2">
            <Plus className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
          </button>
        </div>

        {/* Total em metas - só aparece se há metas */}
        {goals.length > 0 && (
          <div className="mx-4 mb-6 bg-white dark:bg-white/5 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                  <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                    <div className="w-3 h-3 border-2 border-white rounded-full"></div>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-text-secondary dark:text-text-secondary-dark">
                    Total em metas
                  </p>
                  <p className="text-xl font-bold text-text-primary dark:text-text-primary-dark">
                    R$ {formatCurrency(totalGoalsValue)}
                  </p>
                </div>
              </div>
              <Eye className="w-6 h-6 text-gray-400" />
            </div>
            
            {/* Progress bar */}
            <div className="mt-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                style={{
                  width: `${totalTargetsValue > 0 ? Math.min((totalGoalsValue / totalTargetsValue) * 100, 100) : 0}%`
                }}
              ></div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-8 px-4 mb-8 border-b border-gray-100 dark:border-gray-800">
          <button 
            onClick={() => setActiveTab("Metas ativas")} 
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === "Metas ativas" 
                ? "border-text-primary dark:border-text-primary-dark text-text-primary dark:text-text-primary-dark font-medium" 
                : "border-transparent text-text-secondary dark:text-text-secondary-dark"
            }`}
          >
            Metas ativas
          </button>
          <button 
            onClick={() => setActiveTab("Metas concluídas")} 
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === "Metas concluídas" 
                ? "border-text-primary dark:border-text-primary-dark text-text-primary dark:text-text-primary-dark font-medium" 
                : "border-transparent text-text-secondary dark:text-text-secondary-dark"
            }`}
          >
            Metas concluídas
          </button>
        </div>

        {/* Goals List */}
        <div className="px-4 space-y-4">
          {activeTab === "Metas ativas" && (
            <>
              {activeGoals.length > 0 ? (
                activeGoals.map(goal => (
                  <div 
                    key={goal.id} 
                    className="bg-white dark:bg-white/5 rounded-xl overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition-all border border-gray-100 dark:border-gray-800" 
                    onClick={() => navigate(`/goals/${goal.id}`)}
                  >
                    {goal.image && (
                      <img src={goal.image} alt={goal.title} className="w-full h-48 object-cover" />
                    )}
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
                            {goal.title}
                          </h3>
                          {goal.category && (
                            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(goal.category)} mt-2`}>
                              {getCategoryIcon(goal.category)}
                              {goal.category}
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <button 
                            className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors" 
                            onClick={(e) => toggleDropdown(goal.id, e)}
                          >
                            <MoreVertical className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                          </button>
                          
                          {openDropdownId === goal.id && (
                             <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                               <button 
                                 onClick={(e) => handleEdit(goal.id, e)}
                                 className="w-full text-left px-4 py-3 text-sm flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-white/5 text-text-primary dark:text-text-primary-dark transition-colors"
                               >
                                 <Edit className="w-4 h-4" /> Editar meta
                               </button>
                               <button 
                                 onClick={(e) => handleDelete(goal.id, e)}
                                 className="w-full text-left px-4 py-3 text-sm flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-white/5 text-red-600 dark:text-red-400 transition-colors"
                               >
                                 <Trash className="w-4 h-4" /> Excluir meta
                               </button>
                             </div>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <span className="text-lg font-bold text-text-primary dark:text-text-primary-dark">
                          R$ {formatCurrency(goal.currentValue)}
                        </span>
                        <span className="text-text-secondary dark:text-text-secondary-dark">
                          R$ {formatCurrency(goal.targetValue)}
                        </span>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-2 w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                          style={{
                            width: `${Math.min((goal.currentValue / goal.targetValue) * 100, 100)}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-8 animate-in fade-in duration-500">
                  <div className="w-48 h-48 mb-8 opacity-20 text-gray-400 dark:text-gray-500">
                    <svg viewBox="0 0 200 200" className="w-full h-full">
                      <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="10,5" />
                      <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="8,4" />
                      <circle cx="100" cy="100" r="40" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6,3" />
                      <circle cx="100" cy="100" r="20" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4,2" />
                    </svg>
                  </div>
                  
                  <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark mb-4">
                    Nenhuma meta
                  </h2>
                  
                  <p className="text-text-secondary dark:text-text-secondary-dark text-center mb-8 leading-relaxed">
                    Clique no botão para adicionar<br />
                    sua primeira meta e começar a<br />
                    alcançar seus objetivos!
                  </p>
                  
                  <button 
                    onClick={() => setIsDialogOpen(true)} 
                    className="bg-white dark:bg-white/10 border border-text-primary dark:border-text-primary-dark rounded-full px-8 py-3 text-text-primary dark:text-text-primary-dark font-medium hover:bg-black/5 dark:hover:bg-white/20 transition-colors"
                  >
                    Adicionar meta
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === "Metas concluídas" && (
            <>
              {completedGoals.length > 0 ? (
                completedGoals.map(goal => (
                  <div 
                    key={goal.id} 
                    className="bg-white dark:bg-white/5 rounded-xl overflow-hidden shadow-sm opacity-75 border border-gray-100 dark:border-gray-800"
                    onClick={() => navigate(`/goals/${goal.id}`)}
                  >
                    {goal.image && (
                      <img src={goal.image} alt={goal.title} className="w-full h-48 object-cover grayscale" />
                    )}
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
                          {goal.title}
                        </h3>
                        {goal.category && (
                          <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(goal.category)}`}>
                            {getCategoryIcon(goal.category)}
                            {goal.category}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-green-500">
                          Concluída
                        </span>
                        <span className="text-text-secondary dark:text-text-secondary-dark">
                          R$ {formatCurrency(goal.targetValue)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-8">
                  <p className="text-text-secondary dark:text-text-secondary-dark text-center">
                    Nenhuma meta concluída ainda
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      
      <CreateGoalDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleCreateGoal}
      />
    </div>
  );
};

export default Goals;