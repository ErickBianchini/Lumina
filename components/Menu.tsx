
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Settings, HelpCircle, Building2, CreditCard, Bookmark, Tag, 
  Target, FileUp, FileDown, LayoutDashboard, Calculator, Sun, 
  Moon, BarChart3, TrendingUp, Scale, Calendar, Share, Star, 
  Shield, Info, ArrowLeft, Layers
} from "lucide-react";
import BottomNav from "./BottomNav";
import { useTheme } from "../context/ThemeContext";

const Menu = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("GERENCIAR");
  const {
    isDark,
    toggleDarkMode
  } = useTheme();
  
  const menuItems = [{
    icon: Building2,
    text: "Contas",
    onClick: () => navigate("/accounts")
  }, {
    icon: CreditCard,
    text: "Cartão de crédito",
    onClick: () => navigate("/cards")
  }, {
    icon: Bookmark,
    text: "Categorias",
    onClick: () => navigate("/categories")
  }, {
    icon: Tag,
    text: "Tags",
    onClick: () => navigate("/tags")
  }, {
    icon: Layers,
    text: "Parcelas",
    onClick: () => navigate("/parcels")
  }, {
    icon: Target,
    text: "Minhas metas",
    onClick: () => navigate("/goals")
  }, {
    icon: BarChart3,
    text: "Gráficos",
    onClick: () => navigate("/charts")
  }, {
    icon: TrendingUp,
    text: "Meu Desempenho",
    onClick: () => navigate("/performance")
  }, {
    icon: Scale,
    text: "Balanço mensal",
    onClick: () => {}
  }, {
    icon: Calendar,
    text: "Calendário",
    onClick: () => navigate("/calendar")
  }, {
    icon: FileUp,
    text: "Importar dados",
    onClick: () => {}
  }, {
    icon: FileDown,
    text: "Exportar relatório",
    onClick: () => navigate("/export-data")
  }, {
    icon: LayoutDashboard,
    text: "Cards da tela inicial",
    onClick: () => navigate("/cards-settings")
  }, {
    icon: Calculator,
    text: "Calculadoras",
    onClick: () => navigate("/calculator")
  }];
  
  const aboutItems = [{
    icon: Shield,
    text: "Termos de Uso",
    onClick: () => navigate("/terms")
  }, {
    icon: HelpCircle,
    text: "Central de ajuda",
    onClick: () => navigate("/help")
  }, {
    icon: Info,
    text: "Sobre o App",
    onClick: () => navigate("/about-app")
  }, {
    icon: Share,
    text: "Convide seus amigos e ganhe até 6.500 pontos!",
    onClick: () => {}
  }, {
    icon: Star,
    text: "Avaliar agora",
    onClick: () => {}
  }];

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 flex flex-col font-sans">
      <div className="container mx-auto px-4 md:ml-64 md:max-w-3xl lg:max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:py-6 px-0">
          <h1 className="text-2xl font-medium text-text-primary dark:text-text-primary-dark">Mais opções</h1>
          <div className="flex gap-4 px-0">
            <button onClick={toggleDarkMode}>
              {isDark ? <Sun className="w-6 h-6 text-text-primary-dark" /> : <Moon className="w-6 h-6 text-text-primary" />}
            </button>
            <Settings className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
            <HelpCircle className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
          </div>
        </div>

        {/* Profile Section */}
        <div className="flex flex-col items-center p-4 mb-4">
          <div className="w-20 h-20 rounded-3xl bg-slate-600 dark:bg-slate-500 flex items-center justify-center mb-3 shadow-lg">
            <span className="text-white text-2xl font-bold">E</span>
          </div>
          <p className="text-text-primary dark:text-text-primary-dark text-lg font-medium">
            Olá, Erick!
          </p>
        </div>

        {/* Menu Items */}
        {activeTab === "GERENCIAR" && <div className="p-4 space-y-4 max-w-lg mx-auto md:grid md:grid-cols-2 md:gap-4 md:space-y-0 md:max-w-none px-0">
            {menuItems.map((item, index) => <button key={index} onClick={item.onClick} className="flex items-center gap-4 w-full p-4 rounded-2xl bg-white dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-sm">
                <item.icon className="w-6 h-6 text-text-secondary dark:text-text-secondary-dark" />
                <span className="text-text-primary dark:text-text-primary-dark">
                  {item.text}
                </span>
              </button>)}
            
            <button onClick={() => setActiveTab("SOBRE")} className="flex items-center gap-4 w-full p-4 rounded-2xl bg-white dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-sm">
              <Info className="w-6 h-6 text-text-secondary dark:text-text-secondary-dark" />
              <span className="text-text-primary dark:text-text-primary-dark">
                Sobre
              </span>
            </button>
          </div>}

        {activeTab === "SOBRE" && <div className="p-4 space-y-4 max-w-lg mx-auto px-0 animate-in slide-in-from-right-4 duration-300">
            <button onClick={() => setActiveTab("GERENCIAR")} className="flex items-center gap-2 mb-2 text-primary font-medium hover:opacity-80 transition-opacity">
               <ArrowLeft className="w-5 h-5" />
               Voltar
            </button>

            {aboutItems.map((item, index) => <button key={index} onClick={item.onClick} className="flex items-center gap-4 w-full p-4 rounded-2xl bg-white dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-sm">
                <item.icon className="w-6 h-6 text-text-secondary dark:text-text-secondary-dark" />
                <span className="text-text-primary dark:text-text-primary-dark">
                  {item.text}
                </span>
              </button>)}
          </div>}
      </div>

      <BottomNav />
    </div>
  );
};
export default Menu;