import React, { useState, useEffect, useRef } from 'react';

interface EntitySelectProps<T> {
  label: string;
  items: T[];
  value: string;
  onChange: (id: string) => void;
  getLabel: (item: T) => string;
  getId?: (item: T) => string;
  placeholder?: string;
  disabled?: boolean;
  strictMatch?: boolean;
  required?: boolean;
}

export function EntitySelect<T extends { _id: string }>({
  label,
  items,
  value,
  onChange,
  getLabel,
  getId = (item) => item._id,
  placeholder,
  disabled,
  strictMatch = false,
  required = true,
}: EntitySelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef({ isOpen: false, highlightedIndex: -1, filteredItems: [] as T[] });

  useEffect(() => {
    stateRef.current.isOpen = isOpen;
  }, [isOpen]);

  useEffect(() => {
    stateRef.current.highlightedIndex = highlightedIndex;
  }, [highlightedIndex]);

  const filteredItems = items.filter((item) =>
    getLabel(item).toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    stateRef.current.filteredItems = filteredItems;
    setHighlightedIndex(filteredItems.length > 0 ? 0 : -1);
  }, [searchTerm, filteredItems.length]);

  useEffect(() => {
    if (isTyping) return;
    const selected = items.find((item) => getId(item) === value);
    setSearchTerm(selected ? getLabel(selected) : '');
  }, [value, items, getId, getLabel, isTyping]);

  const selectItem = (item: T) => {
    setIsTyping(false);
    setSearchTerm(getLabel(item));
    onChange(getId(item));
    setIsOpen(false);
    setHighlightedIndex(-1);
    stateRef.current.isOpen = false;
    stateRef.current.highlightedIndex = -1;
    inputRef.current?.focus();
  };

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const { isOpen: open, highlightedIndex: idx, filteredItems: list } = stateRef.current;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!open) {
          setIsOpen(true);
          stateRef.current.isOpen = true;
          setHighlightedIndex(list.length > 0 ? 0 : -1);
          stateRef.current.highlightedIndex = list.length > 0 ? 0 : -1;
        } else {
          const newIdx = idx < list.length - 1 ? idx + 1 : idx;
          setHighlightedIndex(newIdx);
          stateRef.current.highlightedIndex = newIdx;
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (open) {
          const newIdx = idx > 0 ? idx - 1 : 0;
          setHighlightedIndex(newIdx);
          stateRef.current.highlightedIndex = newIdx;
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!open) {
          setIsOpen(true);
          stateRef.current.isOpen = true;
          setHighlightedIndex(list.length > 0 ? 0 : -1);
          stateRef.current.highlightedIndex = list.length > 0 ? 0 : -1;
        } else if (idx >= 0 && idx < list.length) {
          selectItem(list[idx]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
        stateRef.current.isOpen = false;
        setIsTyping(false);
        if (strictMatch) {
          const selected = items.find((item) => getId(item) === value);
          setSearchTerm(selected ? getLabel(selected) : '');
        }
      }
    };

    input.addEventListener('keydown', handleKeyDown);
    return () => input.removeEventListener('keydown', handleKeyDown);
  }, [items, value, getId, getLabel, strictMatch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsTyping(true);
    setSearchTerm(e.target.value);
    setIsOpen(true);
    stateRef.current.isOpen = true;
    setHighlightedIndex(0);
    stateRef.current.highlightedIndex = 0;
    onChange('');
  };

  const handleBlur = () => {
    setTimeout(() => {
      setIsOpen(false);
      stateRef.current.isOpen = false;
      setIsTyping(false);
      if (strictMatch) {
        const selected = items.find((item) => getId(item) === value);
        setSearchTerm(selected ? getLabel(selected) : '');
      }
    }, 200);
  };

  return (
    <div className="relative">
      <label className="block text-sm text-gray-400 mb-1">{label}</label>
      <input
        ref={inputRef}
        type="text"
        value={searchTerm}
        disabled={disabled}
        onChange={handleInputChange}
        onFocus={() => {
          setIsOpen(true);
          stateRef.current.isOpen = true;
          setHighlightedIndex(filteredItems.length > 0 ? 0 : -1);
          stateRef.current.highlightedIndex = filteredItems.length > 0 ? 0 : -1;
        }}
        onBlur={handleBlur}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        className={`w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500 transition-colors ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      />

      {isOpen && !disabled && (
        <ul
          className="absolute z-10 w-full bg-gray-800 border border-gray-600 mt-1 max-h-40 overflow-y-auto rounded shadow-xl"
          onMouseDown={(e) => e.preventDefault()}
        >
          {filteredItems.length > 0 ? (
            filteredItems.map((item, index) => {
              const id = getId(item);
              const isHighlighted = index === highlightedIndex;
              return (
                <li
                  key={id}
                  className={`p-3 cursor-pointer text-white border-b border-gray-700/50 last:border-0 transition-colors ${
                    isHighlighted ? 'bg-gray-600' : 'hover:bg-gray-700'
                  }`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectItem(item);
                  }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => selectItem(item)}
                >
                  {getLabel(item)}
                </li>
              );
            })
          ) : (
            <li className="p-3 text-gray-500 text-sm">No options found</li>
          )}
        </ul>
      )}
    </div>
  );
}

export default EntitySelect;