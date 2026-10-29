import React, { useState } from "react";
import { ArrowLeft, Plus, MoreVertical, Edit, Trash2, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCategoryIcon, getCategoryColor, renderCategoryIcon, getCategoryIconName } from "../utils/transactionUtils";
import { useCategoryContext, Category, isDefaultCategory } from "../context/CategoryContext";
import CategoryDialog from "./category/CategoryDialog";

const Categories = () => {
  const navigate = useNavigate();
  const { customCategories, addCategory, updateCategory, deleteCategory, restoreDefaultCategories } = useCategoryContext();
  
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>("expense");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  
  // State for deletion confirmation
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

  // Filter categories by type
  const categories = customCategories.filter(c => c.type === activeTab);

  const handleCreate = (data: { name: string, color: string, icon: string }) => {
    addCategory({ name: data.name, type: activeTab, color: data.color, icon: data.icon });
    setDialogOpen(false);
  };

  const handleUpdate = (data: { name: string, color: string, icon: string }) => {
    if (editingCategory) {
      updateCategory(editingCategory.id, { name: data.name, color: data.color, icon: data.icon });
      setEditingCategory(null);
      setDialogOpen(false);
    }
  };

  const openEdit = (catId: string) => {
    const cat = customCategories.find(c => c.id === catId);
    if (cat) {
      setEditingCategory(cat);
      setDialogOpen(true);
      setOpenDropdownId(null);
    }
  };

  // Triggered by Dropdown "Excluir" (only available for non-default categories)
  const promptDelete = (catId: string) => {
    const cat = customCategories.find(c => c.id === catId);
    if (cat && isDefaultCategory(cat)) return;
    setCategoryToDelete(catId);
    setOpenDropdownId(null);
  };

  // Executed when user confirms "Excluir" in modal
  const confirmDelete = () => {
    if (categoryToDelete) {
      const cat = customCategories.find(c => c.id === categoryToDelete);
      if (cat && isDefaultCategory(cat)) {
        setCategoryToDelete(null);
        return;
      }
      deleteCategory(categoryToDelete);
      
      // Close dialog if we are currently editing the deleted category
      if (editingCategory?.id === categoryToDelete) {
        setDialogOpen(false);
        setEditingCategory(null);
      }
      setCategoryToDelete(null);
    }
  };

  return (
    <div 
      className="min-h-screen bg-background dark:bg-background-dark pb-4 font-sans" 
      onClick={() => {
        setOpenDropdownId(null);
        setHeaderMenuOpen(false);
      }}
    >
      <div className="container mx-auto px-4 max-w-lg md:max-w-3xl lg:max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:py-6 sticky top-0 bg-background/80 dark:bg-background-dark/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/menu')} className="p-2 -ml-2 text-text-primary dark:text-text-primary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">Categorias</h1>
          </div>
          
          <div className="relative">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setHeaderMenuOpen(!headerMenuOpen);
              }}
              className="p-2 -mr-2 text-text-secondary dark:text-text-secondary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors"
              title="Opções"
            >
              <MoreVertical className="w-6 h-6" />
            </button>
            
            {headerMenuOpen && (
              <div className="absolute right-0 top-12 w-64 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 z-30 overflow-hidden animate-in fade-in zoom-in-95 p-1">
                <button 
                  onClick={async (e) => {
                    e.stopPropagation();
                    setHeaderMenuOpen(false);
                    await restoreDefaultCategories();
                  }}
                  className="w-full text-left px-3 py-2.5 text-sm text-text-primary dark:text-text-primary-dark hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl flex items-center gap-2.5 transition-colors"
                >
                  <RotateCcw className="w-4 h-4 text-[#FF5C5C]" />
                  <span>Restaurar categorias padrão</span>
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex justify-center mb-6">
          <div className="bg-gray-200 dark:bg-white/5 rounded-full p-1 flex shadow-inner">
            <button
              onClick={() => setActiveTab('expense')}
              className={`px-8 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === 'expense' 
                  ? 'bg-white dark:bg-white/10 text-red-500 shadow-sm' 
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              DESPESAS
            </button>
            <button
              onClick={() => setActiveTab('income')}
              className={`px-8 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === 'income' 
                  ? 'bg-white dark:bg-white/10 text-green-500 shadow-sm' 
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              RECEITAS
            </button>
          </div>
        </div>
        
        {/* List */}
        <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm min-h-[400px]">
          <div className="space-y-3 pb-24">
            {categories.map((category) => {
              const isDefault = isDefaultCategory(category);
              return (
                <div key={category.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-white/5 rounded-2xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-4">
                    <div 
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${!category.color ? getCategoryColor(category.name) : ''}`}
                      style={category.color ? { backgroundColor: `${category.color}33`, color: category.color } : {}}
                    >
                      {/* Use the new centralized renderer */}
                      {category.icon ? renderCategoryIcon(category.icon, "", 20) : getCategoryIcon(category.name)}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-text-primary dark:text-text-primary-dark font-medium">{category.name}</span>
                      {isDefault && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-200/70 dark:bg-white/10 text-gray-500 dark:text-gray-400">
                          Padrão
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="relative">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setHeaderMenuOpen(false);
                        setOpenDropdownId(openDropdownId === category.id ? null : category.id);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    
                    {openDropdownId === category.id && (
                      <div className="absolute right-0 top-10 w-40 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-30 overflow-hidden animate-in fade-in zoom-in-95">
                        <button 
                          onClick={(e) => { e.stopPropagation(); openEdit(category.id); }}
                          className="w-full text-left px-4 py-3 text-sm text-text-primary dark:text-text-primary-dark hover:bg-gray-50 dark:hover:bg-white/5 flex items-center gap-2"
                        >
                          <Edit className="w-4 h-4" /> Editar
                        </button>
                        {!isDefault && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); promptDelete(category.id); }}
                            className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-2 border-t border-gray-100 dark:border-gray-700/60"
                          >
                            <Trash2 className="w-4 h-4" /> Excluir
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            
            {categories.length === 0 && (
              <div className="text-center py-10 text-gray-400">
                Nenhuma categoria encontrada.
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* FAB */}
      <button 
        onClick={() => { setEditingCategory(null); setDialogOpen(true); }}
        className={`fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 z-20 ${
          activeTab === 'expense' ? 'bg-[#FF5C5C] hover:bg-[#ff4545]' : 'bg-[#22C55E] hover:bg-[#16a34a]'
        }`}
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      {/* Dialog */}
      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={editingCategory ? handleUpdate : handleCreate}
        onDelete={
          editingCategory && !isDefaultCategory(editingCategory)
            ? () => { setDialogOpen(false); promptDelete(editingCategory.id); } 
            : undefined
        }
        initialName={editingCategory?.name}
        initialColor={editingCategory?.color}
        initialIcon={editingCategory?.icon || (editingCategory ? getCategoryIconName(editingCategory.name) : undefined)}
        title={editingCategory ? 'Editar Categoria' : 'Criar nova categoria'}
      />

      {/* Deletion Confirmation Modal */}
      {categoryToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#1e1e24] w-[90%] max-w-xs rounded-3xl p-6 shadow-2xl transform animate-in zoom-in-95 duration-200 text-center">
            <h3 className="text-lg font-medium text-text-primary dark:text-gray-100 mb-6 leading-tight">
              Você tem certeza que deseja excluir esta categoria?
            </h3>
            
            <div className="flex flex-col gap-3">
              <button
                onClick={confirmDelete}
                className="w-full py-3.5 rounded-full bg-[#FF5C5C] text-white font-semibold shadow-lg shadow-red-500/30 hover:bg-[#ff4545] transition-colors"
              >
                Excluir
              </button>
              <button
                onClick={() => setCategoryToDelete(null)}
                className="w-full py-3.5 rounded-full bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;