import React, { useState } from 'react';
import { useStore } from '../../store';
import { cn, Card, Button, Input, Badge } from '../../components/ui/UIComponents';
import { Banner } from '../../types';
import { Plus, Edit, Trash2, Upload, GripVertical, Image as ImageIcon, Link as LinkIcon, Eye, EyeOff } from 'lucide-react';

export const BannersView = () => {
    const { banners, addBanner, updateBanner, deleteBanner } = useStore();
    const [isEditing, setIsEditing] = useState(false);
    const [currentBanner, setCurrentBanner] = useState<Partial<Banner>>({});

    const handleSave = () => {
        if (!currentBanner.title || !currentBanner.image) {
            alert("Title and Image are required");
            return;
        }

        if (currentBanner.id) {
            updateBanner(currentBanner.id, currentBanner);
        } else {
            addBanner({
                title: currentBanner.title,
                image: currentBanner.image,
                link: currentBanner.link || '',
                order: currentBanner.order || banners.length + 1,
                isActive: currentBanner.isActive !== false,
                position: currentBanner.position || 'TOP'
            });
        }
        setIsEditing(false);
        setCurrentBanner({});
    };

    const openAdd = () => {
        setCurrentBanner({
            isActive: true,
            order: banners.length + 1,
            title: '',
            image: '',
            link: '',
            position: 'TOP'
        });
        setIsEditing(true);
    };

    const sortedBanners = [...banners].sort((a, b) => a.order - b.order);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-serif font-bold">Banners Management</h2>
                <Button onClick={openAdd}><Plus size={16} className="mr-2" /> Add Banner</Button>
            </div>

            {isEditing && (
                <Card className="p-6 mb-6 bg-stone-50 border-primary/20">
                    <h3 className="font-bold mb-4">{currentBanner.id ? 'Edit Banner' : 'New Banner'}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="md:col-span-2">
                            <label className="text-xs font-medium text-stone-500">Title</label>
                            <Input
                                value={currentBanner.title || ''}
                                onChange={e => setCurrentBanner({ ...currentBanner, title: e.target.value })}
                                placeholder="e.g. Morning Bliss Promotion"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-xs font-medium text-stone-500 mb-1 block">Image URL</label>
                            <div className="flex gap-2">
                                <Input
                                    value={currentBanner.image || ''}
                                    onChange={e => setCurrentBanner({ ...currentBanner, image: e.target.value })}
                                    placeholder="https://..."
                                />
                                <div className="w-20 h-12 bg-stone-200 rounded-lg flex items-center justify-center shrink-0 border border-stone-300 overflow-hidden">
                                    {currentBanner.image ? (
                                        <img src={currentBanner.image} className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon size={16} className="text-stone-400" />
                                    )}
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-stone-500">Link (Optional)</label>
                            <div className="relative">
                                <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                <Input
                                    value={currentBanner.link || ''}
                                    onChange={e => setCurrentBanner({ ...currentBanner, link: e.target.value })}
                                    placeholder="/client/product/p1"
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-stone-500">Display Order</label>
                            <Input
                                type="number"
                                value={currentBanner.order || ''}
                                onChange={e => setCurrentBanner({ ...currentBanner, order: Number(e.target.value) })}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-stone-500">Position</label>
                            <select
                                className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-sm h-[46px]"
                                value={currentBanner.position || 'TOP'}
                                onChange={e => setCurrentBanner({ ...currentBanner, position: e.target.value as any })}
                            >
                                <option value="TOP">Top (Hero)</option>
                                <option value="MIDDLE">Middle (Between Sections)</option>
                            </select>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-2 mt-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                checked={currentBanner.isActive !== false}
                                onChange={e => setCurrentBanner({ ...currentBanner, isActive: e.target.checked })}
                                className="w-5 h-5 accent-primary"
                            />
                            <label htmlFor="isActive" className="font-medium text-sm cursor-pointer">Banner Active</label>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                        <Button onClick={handleSave}>Save Banner</Button>
                    </div>
                </Card>
            )}

            <div className="grid grid-cols-1 gap-4">
                {sortedBanners.map((banner) => (
                    <Card key={banner.id} className="flex flex-col md:flex-row gap-4 p-4 items-center group hover:border-primary/30 transition-all">
                        <div className="flex items-center gap-3 text-stone-300 cursor-move">
                            <GripVertical size={20} />
                            <span className="font-mono text-xs font-bold w-4">{banner.order}</span>
                        </div>
                        <div className="w-full md:w-48 h-24 bg-stone-100 rounded-lg overflow-hidden shrink-0 relative border border-stone-200">
                            <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" onError={(e) => e.currentTarget.src = 'https://placehold.co/400x200?text=No+Image'} />
                            {!banner.isActive && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-bold">
                                    <EyeOff size={16} className="mr-1" /> HIDDEN
                                </div>
                            )}
                        </div>
                        <div className="flex-1 w-full">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg text-secondary">{banner.title}</h3>
                                    {banner.link && (
                                        <div className="flex items-center gap-1 text-xs text-primary mt-1">
                                            <LinkIcon size={12} />
                                            <span className="truncate max-w-[200px]">{banner.link}</span>
                                        </div>
                                    )}
                                    <div className="mt-2 flex gap-2">
                                        <Badge variant={banner.isActive ? 'success' : 'default'}>
                                            {banner.isActive ? 'Active' : 'Inactive'}
                                        </Badge>
                                        <Badge variant="info">
                                            {banner.position || 'TOP'}
                                        </Badge>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                    <Button variant="ghost" size="sm" onClick={() => { setCurrentBanner(banner); setIsEditing(true); }}>
                                        <Edit size={16} />
                                    </Button>
                                    <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => deleteBanner(banner.id)}>
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
                {banners.length === 0 && (
                    <div className="text-center py-12 bg-stone-50 rounded-xl border border-dashed border-stone-300">
                        <ImageIcon size={48} className="mx-auto text-stone-300 mb-4" />
                        <p className="text-stone-500 font-medium">No banners yet.</p>
                        <Button onClick={openAdd} variant="ghost" className="mt-2">Add your first banner</Button>
                    </div>
                )}
            </div>
        </div>
    );
};
