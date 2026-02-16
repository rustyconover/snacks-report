import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface Company {
  id: string;
  name: string;
  slug: string;
  domain: string;
  industry: string;
}

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (query.trim().length < 2) {
        setResults([]);
        setShowDropdown(false);
        return;
      }

      const fetchCompanies = async () => {
        setLoading(true);
        try {
          const response = await fetch(`/api/companies?q=${encodeURIComponent(query)}`);
          if (!response.ok) throw new Error('Failed to fetch companies');

          const data = await response.json();
          setResults(data.companies || []);
          setShowDropdown(true);
        } catch (error) {
          console.error('Error searching companies:', error);
          setResults([]);
        } finally {
          setLoading(false);
        }
      };

      fetchCompanies();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleSelectCompany = (slug: string) => {
    window.location.href = `/company/${slug}`;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  return (
    <div className="relative w-full max-w-lg" ref={dropdownRef}>
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search companies..."
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
            if (results.length > 0) {
              setShowDropdown(true);
            }
          }}
          className="w-full pr-10"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
          </div>
        )}
      </div>

      {showDropdown && query.trim().length >= 2 && (
        <div className="absolute z-50 w-full mt-2 bg-white border rounded-lg shadow-lg max-h-96 overflow-y-auto">
          {results.length > 0 ? (
            <ul className="py-2">
              {results.map(company => (
                <li key={company.id}>
                  <button
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectCompany(company.slug);
                    }}
                    className={cn(
                      'w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors',
                      'flex flex-col gap-1'
                    )}
                  >
                    <div className="font-medium text-gray-900">{company.name}</div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>{company.industry}</span>
                      {company.domain && (
                        <>
                          <span>•</span>
                          <span>{company.domain}</span>
                        </>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-8 text-center text-gray-500">
              No results found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
