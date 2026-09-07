import React, { useState, useEffect } from 'react';
import { FileText, Palette, Image as ImageIcon, Check, ArrowLeft, Trash2 } from 'lucide-react';
import { AVAILABLE_ICONS, renderCategoryIcon } from '../../utils/transactionUtils';

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { name: string; color: string; icon: string }) => void;
  onDelete?: () => void;
  initialName?: string;
  initialColor?: string;
  initialIcon?: string;
  title: string;
}

// Extended list of colors for the picker
const COLORS = [
  '#A855F7', // Purple-500
  '#22C55E', // Green-500
  '#EAB308', // Yellow-500
  '#3B82F6', // Blue-500
  '#EF4444', // Red-500
  '#EC4899', // Pink-500
  '#F97316', // Orange-500
  '#14B8A6', // Teal-500
  '#06B6D4', // Cyan-500
  '#6366F1', // Indigo-500
  '#84CC16', // Lime-500
  '#64748B', // Slate-500
  '#71717A', // Zinc-500
  '#78716C', // Stone-500
  '#D946EF', // Fuchsia-500
  '#F43F5E', // Rose-500
  '#8B5CF6', // Violet-500
  '#10B981', // Emerald-500
  '#F59E0B', // Amber-500
  '#0EA5E9', // Sky-500
  '#1E293B', // Slate-800
  '#BE123C', // Rose-700
  '#4338CA', // Indigo-700
  '#15803D', // Green-700
  '#B45309', // Amber-700
  '#525252', // Neutral-600
  '#7C2D12', // Orange-900
  '#831843', // Pink-900
  '#14532D', // Green-900
  '#1E3A8A', // Blue-900
];

const CategoryDialog: React.FC<CategoryDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
  onDelete,
  initialName = '',
  initialColor = COLORS[0],
  initialIcon = AVAILABLE_ICONS[0],
  title
}) => {
  const [name, setName] = useState(initialName);
  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [selectedIcon, setSelectedIcon] = useState(initialIcon);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  
  // State to track the start index of visible icons in the main dialog
  const [visibleIconStartIndex, setVisibleIconStartIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setName(initialName);
      setSelectedColor(initialColor || COLORS[0]);
      const icon = initialIcon || AVAILABLE_ICONS[0];
      setSelectedIcon(icon);
      setShowIconPicker(false);
      setShowColorPicker(false);
      
      // Initialize visible icons based on current selection
      const index = Array.isArray(AVAILABLE_ICONS) ? AVAILABLE_ICONS.indexOf(icon as string) : 0;
      if (index !== -1) {
        setVisibleIconStartIndex(index);
      } else {
        setVisibleIconStartIndex(0);
      }
    }
  }, [open, initialName, initialColor, initialIcon]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit({ name, color: selectedColor, icon: selectedIcon });
      setName('');
    }
  };

  const handleIconSelectFromPicker = (icon: string) => {
    setSelectedIcon(icon);
    const index = Array.isArray(AVAILABLE_ICONS) ? AVAILABLE_ICONS.indexOf(icon) : 0;
    if (index !== -1) {
      setVisibleIconStartIndex(index);
    }
    setShowIconPicker(false);
  };

  const getVisibleIcons = () => {
    const icons = [];
    for (let i = 0; i < 5; i++) {
      // Use modulo to wrap around if we reach the end of the array
      const index = (visibleIconStartIndex + i) % AVAILABLE_ICONS.length;
      icons.push(AVAILABLE_ICONS[index]);
    }
    return icons;
  };

  // Helper to convert hex to rgba for transparent background preview
  const getTransparentStyle = (color: string) => ({
    backgroundColor: `${color}33`, // ~20% opacity
    color: color
  });

  // Icon Picker View
  if (showIconPicker) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background dark:bg-background-dark animate-in slide-in-from-right duration-300 flex-col">
        <div className="w-full max-w-lg mx-auto flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center gap-4 p-4 border-b border-gray-100 dark:border-gray-800">
            <button 
              onClick={() => setShowIconPicker(false)}
              className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-primary dark:text-text-primary-dark transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">Selecionar Ícone</h2>
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-5 gap-6 justify-items-center">
              {AVAILABLE_ICONS.map((iconKey) => {
                const isSelected = selectedIcon === iconKey;
                return (
                  <button
                    key={iconKey}
                    onClick={() => handleIconSelectFromPicker(iconKey)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
                      isSelected 
                        ? 'scale-110 shadow-sm ring-2 ring-offset-2 ring-gray-200 dark:ring-gray-700 dark:ring-offset-gray-900' 
                        : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500'
                    }`}
                    style={
                      isSelected 
                        ? getTransparentStyle(selectedColor) 
                        : {}
                    }
                  >
                    {renderCategoryIcon(iconKey, "w-6 h-6", 24)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Color Picker View
  if (showColorPicker) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background dark:bg-background-dark animate-in slide-in-from-right duration-300 flex-col">
        <div className="w-full max-w-lg mx-auto flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center gap-4 p-4 border-b border-gray-100 dark:border-gray-800">
            <button 
              onClick={() => setShowColorPicker(false)}
              className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-primary dark:text-text-primary-dark transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">Selecionar Cor</h2>
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-5 gap-6 justify-items-center">
              {COLORS.map((color) => {
                const isSelected = selectedColor === color;
                return (
                  <button
                    key={color}
                    onClick={() => {
                      setSelectedColor(color);
                      setShowColorPicker(false);
                    }}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
                       isSelected ? 'scale-110 ring-2 ring-offset-2 ring-gray-300 dark:ring-gray-600' : 'hover:scale-105'
                    }`}
                    style={getTransparentStyle(color)}
                  >
                    {isSelected && <Check className="w-6 h-6" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main Form View
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#1e1e24] w-full max-w-md rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="p-6 pt-8 space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-medium text-text-primary dark:text-gray-100">
              {title}
            </h2>
            {onDelete && (
              <button 
                type="button"
                onClick={onDelete}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                title="Excluir categoria"
              >
                <Trash2 size={20} />
              </button>
            )}
          </div>

          <div className="space-y-8">
            {/* Description */}
            <div className="flex items-center gap-5">
               <FileText className="w-6 h-6 text-gray-400 stroke-[1.5]" />
               <div className="flex-1 border-b border-gray-200 dark:border-gray-700 pb-2">
                 <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Descrição</label>
                 <input
                   type="text"
                   value={name}
                   onChange={(e) => setName(e.target.value)}
                   className="w-full bg-transparent text-lg text-text-primary dark:text-white focus:outline-none placeholder-gray-500"
                   placeholder="Ex: Assinatura"
                   autoFocus
                 />
               </div>
            </div>

            {/* Color */}
            <div className="flex items-center gap-5">
              <Palette className="w-6 h-6 text-gray-400 stroke-[1.5]" />
              <div className="flex-1 border-b border-gray-200 dark:border-gray-700 pb-4">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">Cor</label>
                <div className="flex items-center gap-3">
                  {COLORS.slice(0, 5).map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${selectedColor === color ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#1e1e24] ring-gray-300 dark:ring-gray-600 scale-110' : ''}`}
                      style={getTransparentStyle(color)}
                    >
                      {selectedColor === color && <Check className="w-5 h-5" strokeWidth={3} />}
                    </button>
                  ))}
                  <button 
                    type="button"
                    onClick={() => setShowColorPicker(true)}
                    className="h-10 px-4 rounded-full bg-gray-100 dark:bg-white/5 text-xs font-medium text-gray-600 dark:text-gray-300 ml-2 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                  >
                    Outros...
                  </button>
                </div>
              </div>
            </div>

            {/* Icon */}
            <div className="flex items-center gap-5">
              <ImageIcon className="w-6 h-6 text-gray-400 stroke-[1.5]" />
              <div className="flex-1 border-b border-gray-200 dark:border-gray-700 pb-4">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">Ícone</label>
                <div className="flex items-center gap-3">
                  {getVisibleIcons().map((icon) => {
                     const isSelected = selectedIcon === icon;
                     const style = isSelected ? getTransparentStyle(selectedColor) : {};
                     const baseClass = "w-10 h-10 rounded-full flex items-center justify-center transition-all border border-transparent";
                     const inactiveClass = "bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-gray-500";
                     
                     return (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setSelectedIcon(icon)}
                        className={`${baseClass} ${isSelected ? 'scale-110' : inactiveClass}`}
                        style={isSelected ? style : {}}
                      >
                         {renderCategoryIcon(icon, "w-5 h-5")}
                      </button>
                    );
                  })}
                  <button 
                    type="button"
                    onClick={() => setShowIconPicker(true)}
                    className="h-10 px-4 rounded-full bg-gray-100 dark:bg-white/5 text-xs font-medium text-gray-600 dark:text-gray-300 ml-2 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                  >
                    Outros...
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 py-3.5 rounded-full border border-[#FF5C5C] text-[#FF5C5C] font-semibold hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors uppercase text-sm tracking-wide"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 py-3.5 rounded-full bg-[#FF5C5C] text-white font-semibold hover:bg-[#ff4545] transition-colors shadow-lg shadow-red-500/20 uppercase text-sm tracking-wide"
            >
              Concluído
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryDialog;