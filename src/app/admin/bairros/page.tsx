'use client';

import { useState, useEffect, useCallback } from 'react';
import { NeighborhoodService, OFFICIAL_NEIGHBORHOODS_BY_CITY } from '@/services/neighborhoodService';
import { MapPin, Plus, Trash2, Home, CheckCircle2, AlertCircle, Building2 } from 'lucide-react';

export default function AdminBairrosPage() {
  const [cities, setCities] = useState<string[]>(() => Object.keys(OFFICIAL_NEIGHBORHOODS_BY_CITY));
  const [selectedCity, setSelectedCity] = useState<string>('Santo André');
  const [neighborhoods, setNeighborhoods] = useState<string[]>([]);
  const [newCity, setNewCity] = useState<string>('');
  const [newCityNeighborhood, setNewCityNeighborhood] = useState<string>('');
  const [newNeighborhood, setNewNeighborhood] = useState<string>('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const loadData = useCallback((cityToLoad: string) => {
    const allCities = NeighborhoodService.getCities();
    setCities(allCities);
    const activeCity = allCities.includes(cityToLoad) ? cityToLoad : allCities[0] || 'Santo André';
    if (activeCity !== cityToLoad) {
      setSelectedCity(activeCity);
    }
    setNeighborhoods(NeighborhoodService.getNeighborhoodsByCity(activeCity));
  }, []);

  useEffect(() => {
    loadData(selectedCity);
    const handleUpdate = () => loadData(selectedCity);
    window.addEventListener('neighborhoods_updated', handleUpdate);
    return () => window.removeEventListener('neighborhoods_updated', handleUpdate);
  }, [selectedCity, loadData]);

  const handleAddCity = (e: React.FormEvent) => {
    e.preventDefault();
    const cityName = newCity.trim();
    const initialNeighborhood = newCityNeighborhood.trim();
    if (!cityName) return;

    const existingCity = NeighborhoodService.getCities().find(
      (c) => c.toLowerCase() === cityName.toLowerCase()
    );

    if (existingCity && !initialNeighborhood) {
      setSelectedCity(existingCity);
      setMessage({ text: `A cidade "${existingCity}" já está cadastrada. Você pode adicionar bairros abaixo.`, type: 'error' });
      return;
    }

    const targetCity = existingCity || cityName;
    if (!existingCity) {
      NeighborhoodService.addCity(cityName);
    }

    let neighborhoodAdded = false;
    if (initialNeighborhood) {
      neighborhoodAdded = NeighborhoodService.addNeighborhood(targetCity, initialNeighborhood);
    }

    setSelectedCity(targetCity);
    setNewCity('');
    setNewCityNeighborhood('');
    loadData(targetCity);

    if (!existingCity && neighborhoodAdded) {
      setMessage({
        text: `Cidade "${targetCity}" e bairro "${initialNeighborhood}" salvos com sucesso!`,
        type: 'success',
      });
    } else if (!existingCity) {
      setMessage({
        text: `Cidade "${targetCity}" adicionada com sucesso! Agora você pode cadastrar os bairros dela abaixo.`,
        type: 'success',
      });
    } else if (neighborhoodAdded) {
      setMessage({
        text: `Bairro "${initialNeighborhood}" salvo com sucesso em ${targetCity}!`,
        type: 'success',
      });
    } else {
      setMessage({
        text: `O bairro "${initialNeighborhood}" já está cadastrado em ${targetCity}.`,
        type: 'error',
      });
    }
  };

  const handleRemoveCity = (city: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (NeighborhoodService.isOfficialCity(city)) return;
    if (confirm(`Tem certeza que deseja remover a cidade "${city}" e seus bairros customizados?`)) {
      NeighborhoodService.removeCity(city);
      const nextCity = selectedCity === city ? 'Santo André' : selectedCity;
      setSelectedCity(nextCity);
      setMessage({ text: `Cidade "${city}" removida com sucesso.`, type: 'success' });
      loadData(nextCity);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNeighborhood.trim()) return;

    const success = NeighborhoodService.addNeighborhood(selectedCity, newNeighborhood.trim());
    if (success) {
      setMessage({ text: `Bairro "${newNeighborhood.trim()}" salvo com sucesso para ${selectedCity}!`, type: 'success' });
      setNewNeighborhood('');
      loadData(selectedCity);
    } else {
      setMessage({ text: `O bairro "${newNeighborhood.trim()}" já está cadastrado em ${selectedCity}.`, type: 'error' });
    }
  };

  const handleRemove = (name: string) => {
    if (confirm(`Tem certeza que deseja remover o bairro "${name}" da lista de ${selectedCity}?`)) {
      NeighborhoodService.removeNeighborhood(selectedCity, name);
      setMessage({ text: `Bairro "${name}" removido com sucesso.`, type: 'success' });
      loadData(selectedCity);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl bg-stone-50 min-h-full">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-950 flex items-center gap-2">
          <MapPin className="w-7 h-7 text-stone-950" />
          Gerenciamento de Cidades e Bairros
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-1 font-medium">
          Administre as cidades de SP e os bairros disponíveis no cadastro de imóveis e na busca do site.
        </p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border text-xs font-bold flex items-center gap-2 shadow-xs ${
          message.type === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-red-50 border-red-300 text-red-950'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Add New City (SP) + Optional Neighborhood */}
      <form onSubmit={handleAddCity} className="bg-white border border-stone-200 rounded-2xl p-6 space-y-3 shadow-sm">
        <label className="text-xs font-extrabold uppercase tracking-wider text-stone-900 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-stone-700" />
          <span>Adicionar Nova Cidade de SP (e Bairro inicial opcional)</span>
        </label>
        <p className="text-xs text-stone-500 font-medium">
          Precisa cadastrar um imóvel em outra cidade do estado de São Paulo? Adicione a cidade aqui para que ela apareça nas listas do site e no cadastro.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Nome da cidade (ex: Campinas, Guarulhos, Diadema)..."
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            className="flex-1 bg-white border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-950 placeholder-stone-400 focus:outline-none focus:border-black font-semibold shadow-xs"
          />
          <input
            type="text"
            placeholder="Primeiro bairro (opcional, ex: Centro)..."
            value={newCityNeighborhood}
            onChange={(e) => setNewCityNeighborhood(e.target.value)}
            className="flex-1 bg-white border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-950 placeholder-stone-400 focus:outline-none focus:border-black font-semibold shadow-xs"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-stone-950 hover:bg-black text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>+ Adicionar Cidade</span>
          </button>
        </div>
      </form>

      {/* City Selector */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4 shadow-sm">
        <label className="text-xs font-extrabold uppercase tracking-wider text-stone-600 block">
          1. Selecione a Cidade para Visualizar e Gerenciar os Bairros ({cities.length}):
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {cities.map((city) => {
            const isCustom = !NeighborhoodService.isOfficialCity(city);
            return (
              <div key={city} className="relative group">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCity(city);
                    setMessage(null);
                  }}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold transition-all border text-center cursor-pointer ${
                    selectedCity === city
                      ? 'bg-stone-950 text-white border-stone-950 shadow-md'
                      : 'bg-white border-stone-300 text-stone-800 hover:bg-stone-100'
                  } ${isCustom ? 'pr-8' : ''}`}
                >
                  <span className="truncate block">{city}</span>
                </button>
                {isCustom && (
                  <button
                    type="button"
                    onClick={(e) => handleRemoveCity(city, e)}
                    title={`Remover cidade ${city}`}
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-lg transition cursor-pointer ${
                      selectedCity === city
                        ? 'text-stone-300 hover:text-red-300 hover:bg-white/10'
                        : 'text-stone-400 hover:text-red-700 hover:bg-red-50'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Add Bairro */}
      <form onSubmit={handleAdd} className="bg-white border border-stone-200 rounded-2xl p-6 space-y-3 shadow-sm">
        <label className="text-xs font-extrabold uppercase tracking-wider text-stone-900 block">
          2. Adicionar Novo Bairro em {selectedCity}
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Digite o nome do novo bairro (ex: Ipiranga, Parque João Ramalho)..."
            value={newNeighborhood}
            onChange={(e) => setNewNeighborhood(e.target.value)}
            className="flex-1 bg-white border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-950 placeholder-stone-400 focus:outline-none focus:border-black font-semibold shadow-xs"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-stone-950 hover:bg-black text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>+ Salvar Bairro</span>
          </button>
        </div>
      </form>

      {/* Neighborhoods List */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <h2 className="text-sm font-bold text-stone-950 flex items-center gap-2">
            <Home className="w-4 h-4 text-stone-900" />
            Bairros Cadastrados em {selectedCity} ({neighborhoods.length})
          </h2>
          <span className="text-xs text-stone-500 font-medium">
            {OFFICIAL_NEIGHBORHOODS_BY_CITY[selectedCity]?.length || 0} bairros oficiais pré-carregados
          </span>
        </div>

        {neighborhoods.length === 0 ? (
          <p className="text-xs text-stone-500 font-medium py-4 text-center">
            Nenhum bairro cadastrado ainda para {selectedCity}. Use o campo acima para adicionar o primeiro bairro.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[500px] overflow-y-auto pr-1">
            {neighborhoods.map((n) => (
              <div
                key={n}
                className="flex items-center justify-between bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-950 font-bold hover:border-stone-400 transition-colors group shadow-2xs"
              >
                <span className="truncate">{n}</span>
                <button
                  type="button"
                  onClick={() => handleRemove(n)}
                  title="Remover Bairro"
                  className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
