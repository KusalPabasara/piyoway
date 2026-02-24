'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag, Trash2, MapPin, ChevronDown, ChevronUp,
    Pencil, Check, X, Star, Clock, Plus, Folder
} from 'lucide-react';
import { TripCartItem, TripCartData, CartItemType, CART_ITEM_CONFIG } from './tripCartTypes';
import { useTripCartStore } from '../../store/tripCartStore';

interface TripCartProps {
    cart: TripCartData;
    onCartNameChange: (name: string) => void;
    onRemoveItem: (id: string) => void;
    onUpdateItem: (id: string, updates: Partial<TripCartItem>) => void;
    isOpen?: boolean;
    onToggle?: () => void;
    mode?: 'ai' | 'manual';
}

export const TripCart = ({
    cart,
    onCartNameChange,
    onRemoveItem,
    onUpdateItem,
    isOpen = true,
    onToggle,
    mode = 'manual',
}: TripCartProps) => {
    const { trips, activeTripId, setActiveTrip, deleteTrip, createTrip } = useTripCartStore();
    const [editingName, setEditingName] = useState(false);
    const [nameInput, setNameInput] = useState(cart.name);
    const [editingItemId, setEditingItemId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<TripCartItem>>({});
    const [collapsedTypes, setCollapsedTypes] = useState<Set<CartItemType>>(new Set());

    // Group items by type
    const grouped = cart.items.reduce<Partial<Record<CartItemType, TripCartItem[]>>>((acc, item) => {
        if (!acc[item.type]) acc[item.type] = [];
        acc[item.type]!.push(item);
        return acc;
    }, {});
    const typeKeys = (Object.keys(grouped) as CartItemType[]).sort();

    const handleSaveName = () => {
        const trimmed = nameInput.trim();
        if (trimmed) {
            onCartNameChange(trimmed);
        } else {
            setNameInput(cart.name);
        }
        setEditingName(false);
    };

    const handleStartEdit = (item: TripCartItem) => {
        setEditingItemId(item.id);
        setEditForm({ title: item.title, notes: item.notes || '', day: item.day, type: item.type });
    };

    const handleSaveEdit = () => {
        if (editingItemId && editForm.title?.trim()) {
            onUpdateItem(editingItemId, editForm);
        }
        setEditingItemId(null);
        setEditForm({});
    };

    const handleCancelEdit = () => {
        setEditingItemId(null);
        setEditForm({});
    };

    const toggleTypeCollapse = (type: CartItemType) => {
        setCollapsedTypes(prev => {
            const next = new Set(prev);
            if (next.has(type)) next.delete(type);
            else next.add(type);
            return next;
        });
    };

    const handleCreateTrip = () => {
        const name = prompt("Enter a name for your new trip:", "My Custom Trip");
        if (name) {
            const newId = createTrip(name, 3, 2);
            setActiveTrip(newId);
        }
    };

    const handleDeleteSite = () => {
        if (confirm("Are you sure you want to delete this trip? This cannot be undone.")) {
            if (activeTripId) {
                deleteTrip(activeTripId);
            }
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-base-200 overflow-hidden shadow-sm flex flex-col h-full">
            {/* Cart Header with Editable Name */}
            <div className="px-5 py-4 border-b border-base-200 bg-gradient-to-r from-secondary/[0.06] to-primary/[0.04]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        {trips.length > 1 ? (
                            <div className="dropdown">
                                <div tabIndex={0} role="button" className="w-8 h-8 bg-gradient-to-br from-secondary to-primary rounded-xl flex items-center justify-center shrink-0 hover:opacity-80 transition-opacity cursor-pointer shadow-sm">
                                    <Folder className="w-4 h-4 text-white" />
                                </div>
                                <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow-xl bg-base-100 rounded-box w-52 mt-2 border border-base-200">
                                    <li className="menu-title px-4 py-2 text-xs font-bold text-base-content/50 uppercase tracking-wider">Switch Trip</li>
                                    {trips.map(t => (
                                        <li key={t.id}>
                                            <button
                                                onClick={() => setActiveTrip(t.id)}
                                                className={`text-sm ${t.id === activeTripId ? 'font-bold text-primary bg-primary/5' : ''}`}
                                            >
                                                {t.name}
                                            </button>
                                        </li>
                                    ))}
                                    <div className="divider my-1 h-[1px]"></div>
                                    <li>
                                        <button onClick={handleCreateTrip} className="text-sm py-2 text-primary hover:bg-primary/5">
                                            <Plus className="w-4 h-4 mr-1" /> Create New Trip
                                        </button>
                                    </li>
                                    <li>
                                        <button onClick={handleDeleteSite} className="text-sm py-2 text-error hover:bg-error/10">
                                            <Trash2 className="w-4 h-4 mr-1" /> Delete Current Trip
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        ) : (
                            <div className="w-8 h-8 bg-gradient-to-br from-secondary to-primary rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                                <ShoppingBag className="w-4 h-4 text-white" />
                            </div>
                        )}

                        {/* Always show dropdown logic even if 1 trip, so they can create/delete */}
                        {trips.length === 1 && (
                            <div className="dropdown">
                                <div tabIndex={0} role="button" className="w-8 h-8 bg-gradient-to-br from-secondary to-primary rounded-xl flex items-center justify-center shrink-0 shadow-sm ml-2">
                                    <ChevronDown className="w-4 h-4 text-white" />
                                </div>
                                <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow-xl bg-base-100 rounded-box w-52 mt-2 border border-base-200">
                                    <li>
                                        <button onClick={handleCreateTrip} className="text-sm py-2 text-primary hover:bg-primary/5">
                                            <Plus className="w-4 h-4 mr-1" /> Create New Trip
                                        </button>
                                    </li>
                                    <li>
                                        <button onClick={handleDeleteSite} className="text-sm py-2 text-error hover:bg-error/10">
                                            <Trash2 className="w-4 h-4 mr-1" /> Delete Current Trip
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        )}

                        {editingName ? (
                            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                <input
                                    autoFocus
                                    value={nameInput}
                                    onChange={(e) => setNameInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSaveName();
                                        if (e.key === 'Escape') { setNameInput(cart.name); setEditingName(false); }
                                    }}
                                    className="flex-1 min-w-0 px-2 py-1 text-sm font-bold border border-primary/30 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 text-base-content"
                                />
                                <button onClick={handleSaveName} className="w-6 h-6 rounded-md bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors">
                                    <Check className="w-3.5 h-3.5 text-primary" />
                                </button>
                                <button onClick={() => { setNameInput(cart.name); setEditingName(false); }} className="w-6 h-6 rounded-md hover:bg-error/10 flex items-center justify-center transition-colors">
                                    <X className="w-3.5 h-3.5 text-error/60" />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setEditingName(true)}
                                className="flex items-center gap-1.5 group min-w-0"
                            >
                                <h3 className="text-sm font-bold text-base-content truncate">{cart.name}</h3>
                                <Pencil className="w-3 h-3 text-base-content/20 group-hover:text-primary transition-colors shrink-0" />
                            </button>
                        )}


                        {cart.items.length > 0 && !editingName && (
                            <span className="bg-gradient-to-r from-secondary/10 to-primary/10 text-secondary text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0">
                                {cart.items.length}
                            </span>
                        )}
                    </div>
                    {onToggle && (
                        <button onClick={onToggle} className="text-xs font-bold text-secondary lg:hidden ml-2">
                            {isOpen ? 'Close' : 'View'}
                        </button>
                    )}
                </div>
            </div>

            {/* Cart Content */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                    >
                        {cart.items.length === 0 ? (
                            <div className="p-8 text-center">
                                <div className="w-14 h-14 bg-gradient-to-br from-secondary/10 to-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <Plus className="w-6 h-6 text-secondary/40" />
                                </div>
                                <p className="text-sm font-bold text-base-content/50">Your trip cart is empty</p>
                                <p className="text-xs text-base-content/30 mt-1.5 max-w-[200px] mx-auto">
                                    {mode === 'ai'
                                        ? 'Chat with the AI assistant to start adding items to your trip.'
                                        : 'Browse the Explore page to add destinations and experiences.'}
                                </p>
                            </div>
                        ) : (
                            <div className="p-3 space-y-3 max-h-[450px] overflow-y-auto">
                                {typeKeys.map((type) => {
                                    const config = CART_ITEM_CONFIG[type];
                                    const items = grouped[type]!;
                                    const collapsed = collapsedTypes.has(type);

                                    return (
                                        <div key={type} className="rounded-xl overflow-hidden">
                                            {/* Type Group Header */}
                                            <button
                                                onClick={() => toggleTypeCollapse(type)}
                                                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border transition-all ${config.bgColor}`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">{config.icon}</span>
                                                    <span className={`text-[11px] font-bold uppercase tracking-wider ${config.color}`}>
                                                        {config.label}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-base-content/30 bg-white/60 px-1.5 py-0.5 rounded-full">
                                                        {items.length}
                                                    </span>
                                                </div>
                                                {collapsed ? (
                                                    <ChevronDown className="w-3.5 h-3.5 text-base-content/30" />
                                                ) : (
                                                    <ChevronUp className="w-3.5 h-3.5 text-base-content/30" />
                                                )}
                                            </button>

                                            {/* Type Group Items */}
                                            <AnimatePresence>
                                                {!collapsed && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="pt-2 space-y-1.5 pl-2">
                                                            {items.map((item) => {
                                                                const isEditing = editingItemId === item.id;

                                                                return (
                                                                    <motion.div
                                                                        key={item.id}
                                                                        layout
                                                                        initial={{ opacity: 0, x: 10 }}
                                                                        animate={{ opacity: 1, x: 0 }}
                                                                        exit={{ opacity: 0, x: -10 }}
                                                                        className="group"
                                                                    >
                                                                        {isEditing ? (
                                                                            /* Inline Edit Form */
                                                                            <div className="bg-primary/[0.03] border border-primary/15 rounded-xl p-3 space-y-2.5">
                                                                                <input
                                                                                    value={editForm.title || ''}
                                                                                    onChange={(e) => setEditForm(f => ({ ...f, title: e.target.value }))}
                                                                                    className="w-full px-2.5 py-1.5 text-xs font-bold border border-base-200 rounded-lg bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                                                                                    placeholder="Title"
                                                                                />
                                                                                <textarea
                                                                                    value={editForm.notes || ''}
                                                                                    onChange={(e) => setEditForm(f => ({ ...f, notes: e.target.value }))}
                                                                                    rows={2}
                                                                                    className="w-full px-2.5 py-1.5 text-xs border border-base-200 rounded-lg bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 resize-none"
                                                                                    placeholder="Notes (optional)"
                                                                                />
                                                                                <div className="flex gap-2">
                                                                                    <select
                                                                                        value={editForm.type || item.type}
                                                                                        onChange={(e) => setEditForm(f => ({ ...f, type: e.target.value as CartItemType }))}
                                                                                        className="flex-1 px-2 py-1.5 text-xs border border-base-200 rounded-lg bg-white focus:outline-none focus:border-primary"
                                                                                    >
                                                                                        {Object.entries(CART_ITEM_CONFIG).map(([key, cfg]) => (
                                                                                            <option key={key} value={key}>{cfg.icon} {cfg.label}</option>
                                                                                        ))}
                                                                                    </select>
                                                                                    <input
                                                                                        type="number"
                                                                                        min={1}
                                                                                        value={editForm.day || ''}
                                                                                        onChange={(e) => setEditForm(f => ({ ...f, day: parseInt(e.target.value) || undefined }))}
                                                                                        className="w-16 px-2 py-1.5 text-xs border border-base-200 rounded-lg bg-white focus:outline-none focus:border-primary text-center"
                                                                                        placeholder="Day"
                                                                                    />
                                                                                </div>
                                                                                <div className="flex justify-end gap-1.5">
                                                                                    <button
                                                                                        onClick={handleCancelEdit}
                                                                                        className="px-3 py-1 text-[10px] font-bold text-base-content/50 hover:text-error bg-base-100 rounded-lg transition-colors"
                                                                                    >
                                                                                        Cancel
                                                                                    </button>
                                                                                    <button
                                                                                        onClick={handleSaveEdit}
                                                                                        className="px-3 py-1 text-[10px] font-bold text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors"
                                                                                    >
                                                                                        Save
                                                                                    </button>
                                                                                </div>
                                                                            </div>
                                                                        ) : (
                                                                            /* Normal Display */
                                                                            <div className="flex items-center gap-2 bg-base-100 rounded-xl p-2.5 hover:bg-base-200/50 transition-colors border border-transparent hover:border-base-200">
                                                                                <div className="flex-1 min-w-0">
                                                                                    <p className="text-xs font-bold text-base-content line-clamp-1">{item.title}</p>
                                                                                    <div className="flex items-center gap-2 mt-0.5">
                                                                                        <span className="text-[10px] text-base-content/40 flex items-center gap-0.5">
                                                                                            <MapPin className="w-2.5 h-2.5" /> {item.location}
                                                                                        </span>
                                                                                        {item.day && (
                                                                                            <span className="text-[9px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                                                                                                Day {item.day}
                                                                                            </span>
                                                                                        )}
                                                                                        {item.rating && (
                                                                                            <span className="text-[10px] text-base-content/40 flex items-center gap-0.5">
                                                                                                <Star className="w-2.5 h-2.5 text-orange-400 fill-orange-400" /> {item.rating}
                                                                                            </span>
                                                                                        )}
                                                                                        {item.duration && (
                                                                                            <span className="text-[10px] text-base-content/40 flex items-center gap-0.5">
                                                                                                <Clock className="w-2.5 h-2.5" /> {item.duration}
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                    {item.notes && (
                                                                                        <p className="text-[10px] text-base-content/30 mt-1 line-clamp-1 italic">{item.notes}</p>
                                                                                    )}
                                                                                </div>
                                                                                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                                                                    <button
                                                                                        onClick={() => handleStartEdit(item)}
                                                                                        className="w-6 h-6 rounded-md hover:bg-primary/10 flex items-center justify-center transition-colors"
                                                                                    >
                                                                                        <Pencil className="w-3 h-3 text-primary/50" />
                                                                                    </button>
                                                                                    <button
                                                                                        onClick={() => onRemoveItem(item.id)}
                                                                                        className="w-6 h-6 rounded-md hover:bg-error/10 flex items-center justify-center transition-colors"
                                                                                    >
                                                                                        <Trash2 className="w-3 h-3 text-error/50" />
                                                                                    </button>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </motion.div>
                                                                );
                                                            })}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
