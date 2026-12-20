
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
    Plus,
    Pencil,
    Trash2,
    X,
    RefreshCw,
    Package,
    Star,
    Upload,
    ChevronLeft,
    ChevronRight,
    Image as ImageIcon
} from 'lucide-react';

const emptyForm = {
    name: '',
    brand: '',
    category: 'watches',
    description: '',
    price: '',
    discountPrice: '',
    stock: '',
    sku: '',
    images: [],
    featured: false,
    isNewProduct: false,
    specifications: []
};

const categoryOptions = [
    { label: 'All Products', value: 'all' },
    { label: 'Watches', value: 'watches' },
    { label: 'Sunglasses', value: 'sunglasses' },
    { label: 'Perfumes', value: 'perfumes' }
];

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [selectedProductIds, setSelectedProductIds] = useState([]);
    const [deletingSelected, setDeletingSelected] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    // LOAD PRODUCTS
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError('');

            const { data } = await api.get('/api/products?limit=200');
            const productList = Array.isArray(data)
                ? data
                : data.products || [];

            setProducts(productList);

            // Keep only selections that still exist.
            setSelectedProductIds((previous) =>
                previous.filter((id) =>
                    productList.some((product) => product._id === id)
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load products.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // CATEGORY FILTERING
    const filteredProducts = categoryFilter === 'all'
        ? products
        : products.filter(
            (product) =>
                String(product.category || '').toLowerCase() === categoryFilter
        );

    const visibleProductIds = filteredProducts.map(
        (product) => product._id
    );

    const allVisibleSelected =
        visibleProductIds.length > 0 &&
        visibleProductIds.every((id) =>
            selectedProductIds.includes(id)
        );

    const toggleProductSelection = (productId) => {
        setSelectedProductIds((previous) =>
            previous.includes(productId)
                ? previous.filter((id) => id !== productId)
                : [...previous, productId]
        );
    };

    const toggleSelectAllVisible = () => {
        setSelectedProductIds((previous) => {
            if (allVisibleSelected) {
                return previous.filter(
                    (id) => !visibleProductIds.includes(id)
                );
            }

            return [...new Set([
                ...previous,
                ...visibleProductIds
            ])];
        });
    };

    // ADD PRODUCT
    const openAddForm = () => {
        setEditingId(null);
        setForm({
            ...emptyForm,
            images: [],
            specifications: []
        });
        setError('');
        setSuccess('');
        setShowForm(true);
    };

    // EDIT PRODUCT
    const openEditForm = (product) => {
        setEditingId(product._id);

        setForm({
            name: product.name || '',
            brand: product.brand || '',
            category: product.category || 'watches',
            description: product.description || '',
            price: product.price ?? '',
            discountPrice: product.discountPrice ?? '',
            stock: product.stock ?? '',
            sku: product.sku || '',
            images: Array.isArray(product.images)
                ? product.images
                : [],
            featured: Boolean(product.featured),
            isNewProduct: Boolean(product.isNewProduct),
            specifications: product.specifications
                ? Object.entries(product.specifications)
                : []
        });

        setError('');
        setSuccess('');
        setShowForm(true);
    };

    const closeForm = () => {
        if (saving || uploading) return;

        setShowForm(false);
        setEditingId(null);
        setForm({
            ...emptyForm,
            images: [],
            specifications: []
        });
        setError('');
        setSuccess('');
    };

    const updateField = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value
        }));
    };

    // IMAGE UPLOAD
    const handleImageUpload = async (event) => {
        const files = Array.from(event.target.files || []);

        if (files.length === 0) return;

        if (form.images.length + files.length > 10) {
            setError('You can upload a maximum of 10 images.');
            event.target.value = '';
            return;
        }

        const invalidFile = files.find(
            (file) => !file.type.startsWith('image/')
        );

        if (invalidFile) {
            setError('Only image files are allowed.');
            event.target.value = '';
            return;
        }

        const tooLarge = files.find(
            (file) => file.size > 10 * 1024 * 1024
        );

        if (tooLarge) {
            setError(`${tooLarge.name} is larger than 10MB.`);
            event.target.value = '';
            return;
        }

        try {
            setUploading(true);
            setError('');
            setSuccess('');

            const formData = new FormData();

            files.forEach((file) => {
                formData.append('images', file);
            });

            const { data } = await api.post(
                '/api/upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            const uploadedImages =
                data.images?.map((image) => image.url) || [];

            setForm((previous) => ({
                ...previous,
                images: [
                    ...previous.images,
                    ...uploadedImages
                ]
            }));

            setSuccess(
                `${uploadedImages.length} image${uploadedImages.length !== 1 ? 's' : ''} uploaded successfully.`
            );
        } catch (err) {
            console.error('Image upload error:', err);
            setError(
                err.response?.data?.message ||
                'Failed to upload images.'
            );
        } finally {
            setUploading(false);
            event.target.value = '';
        }
    };

    const removeImage = (index) => {
        setForm((previous) => ({
            ...previous,
            images: previous.images.filter(
                (_, imageIndex) => imageIndex !== index
            )
        }));
    };

    const moveImage = (fromIndex, toIndex) => {
        if (toIndex < 0 || toIndex >= form.images.length) return;
        setForm((previous) => {
            const updated = [...previous.images];
            const [item] = updated.splice(fromIndex, 1);
            updated.splice(toIndex, 0, item);
            return {
                ...previous,
                images: updated
            };
        });
    };

    const setMainImage = (index) => {
        if (index === 0) return;
        moveImage(index, 0);
    };

    // SPECIFICATIONS
    const updateSpecification = (index, key, value) => {
        const specifications = [...form.specifications];
        specifications[index] = [key, value];

        setForm((previous) => ({
            ...previous,
            specifications
        }));
    };

    const addSpecification = () => {
        setForm((previous) => ({
            ...previous,
            specifications: [
                ...previous.specifications,
                ['', '']
            ]
        }));
    };

    const removeSpecification = (index) => {
        setForm((previous) => ({
            ...previous,
            specifications: previous.specifications.filter(
                (_, specificationIndex) =>
                    specificationIndex !== index
            )
        }));
    };

    // VALIDATION
    const validateForm = () => {
        if (!form.name.trim()) {
            return 'Product name is required.';
        }

        if (!form.brand.trim()) {
            return 'Brand is required.';
        }

        if (!form.description.trim()) {
            return 'Description is required.';
        }

        if (form.price !== '' && Number(form.price) < 0) {
            return 'Enter a valid price.';
        }

        if (
            form.stock === '' ||
            Number(form.stock) < 0
        ) {
            return 'Enter a valid stock quantity.';
        }

        if (!form.sku.trim()) {
            return 'SKU is required.';
        }

        if (form.images.length === 0) {
            return 'Please upload at least one product image.';
        }

        if (
            form.price !== '' &&
            form.discountPrice !== '' &&
            Number(form.discountPrice) >= Number(form.price)
        ) {
            return 'Discount price should be lower than the original price.';
        }

        return null;
    };

    // SAVE PRODUCT
    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setSaving(true);

            const specifications = {};

            form.specifications.forEach(([key, value]) => {
                if (key.trim()) {
                    specifications[key.trim()] = value;
                }
            });

            const productData = {
                name: form.name.trim(),
                brand: form.brand.trim(),
                category: form.category,
                description: form.description.trim(),
                price: form.price === '' ? null : Number(form.price),
                discountPrice: form.discountPrice === ''
                    ? null
                    : Number(form.discountPrice),
                stock: Number(form.stock),
                sku: form.sku.trim(),
                images: form.images,
                specifications,
                featured: form.featured,
                isNewProduct: form.isNewProduct
            };

            if (editingId) {
                await api.put(
                    `/api/products/${editingId}`,
                    productData
                );
                setSuccess('Product updated successfully.');
            } else {
                await api.post('/api/products', productData);
                setSuccess('Product created successfully.');
            }

            await fetchProducts();

            setTimeout(() => {
                setShowForm(false);
                setEditingId(null);
                setForm({
                    ...emptyForm,
                    images: [],
                    specifications: []
                });
                setSuccess('');
            }, 800);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to save product.'
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE ONE PRODUCT
    const handleDelete = async (product) => {
        const confirmed = window.confirm(
            `Delete "${product.name}"? This cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setError('');
            setSuccess('');

            await api.delete(`/api/products/${product._id}`);

            setSelectedProductIds((previous) =>
                previous.filter((id) => id !== product._id)
            );

            setSuccess('Product deleted successfully.');
            await fetchProducts();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to delete product.'
            );
        }
    };

    // DELETE MULTIPLE SELECTED PRODUCTS
    const handleDeleteSelected = async () => {
        const selectedProducts = products.filter((product) =>
            selectedProductIds.includes(product._id)
        );

        if (
            selectedProducts.length === 0 ||
            deletingSelected
        ) {
            return;
        }

        const confirmed = window.confirm(
            `Delete ${selectedProducts.length} selected product${selectedProducts.length === 1 ? '' : 's'}? This cannot be undone.`
        );

        if (!confirmed) return;

        setDeletingSelected(true);
        setError('');
        setSuccess('');

        const failedProducts = [];
        let deletedCount = 0;

        try {
            // Use the existing delete endpoint for each product.
            for (const product of selectedProducts) {
                try {
                    await api.delete(`/api/products/${product._id}`);
                    deletedCount += 1;
                } catch (err) {
                    failedProducts.push(
                        product.name || 'Unnamed product'
                    );
                }
            }

            await fetchProducts();

            if (failedProducts.length > 0) {
                setError(
                    `${deletedCount} product${deletedCount === 1 ? '' : 's'} deleted. Failed to delete: ${failedProducts.join(', ')}. The remaining selections are available to retry.`
                );
            } else {
                setSelectedProductIds([]);
                setSuccess(
                    `${deletedCount} product${deletedCount === 1 ? '' : 's'} deleted successfully.`
                );
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Could not refresh the product list after deleting selected products.'
            );
        } finally {
            setDeletingSelected(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="w-10 h-10 border-2 border-crimson border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white px-4 sm:px-6 lg:px-8 py-8">
            <div className="max-w-7xl mx-auto">
                {/* HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <div className="flex items-center gap-3">
                            <Package className="w-7 h-7 text-crimson" />
                            <h1 className="font-playfair text-3xl uppercase tracking-wider">
                                Products
                            </h1>
                        </div>
                        <p className="text-white/40 text-sm mt-2">
                            Add and manage your Crown & Cuff products
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={fetchProducts}
                            className="flex items-center gap-2 px-4 py-2.5 border border-white/10 hover:border-white/30 text-white/70 hover:text-white text-xs uppercase tracking-widest transition-colors"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Refresh
                        </button>

                        <button
                            onClick={openAddForm}
                            className="flex items-center gap-2 bg-crimson hover:bg-crimson-light px-5 py-2.5 text-xs uppercase tracking-widest font-semibold transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Add Product
                        </button>
                    </div>
                </div>

                {/* MESSAGES */}
                {error && (
                    <div className="bg-red-950/40 border border-red-900 text-red-400 px-4 py-3 mb-6 text-sm">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-emerald-950/40 border border-emerald-900 text-emerald-400 px-4 py-3 mb-6 text-sm">
                        {success}
                    </div>
                )}

                {/* CATEGORY FILTER AND BULK ACTIONS */}
                <div className="mb-6 flex flex-col gap-4 rounded-sm border border-white/10 bg-[#0E0E0E] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-[10px] uppercase tracking-widest text-white/40">
                            Category
                        </span>

                        {categoryOptions.map((category) => (
                            <button
                                key={category.value}
                                type="button"
                                onClick={() => setCategoryFilter(category.value)}
                                className={`border px-3 py-2 text-[10px] uppercase tracking-widest transition-colors ${categoryFilter === category.value
                                        ? 'border-crimson bg-crimson/15 text-white'
                                        : 'border-white/10 text-white/50 hover:border-white/30 hover:text-white'
                                    }`}
                            >
                                {category.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <label className="flex cursor-pointer items-center gap-2 text-xs text-white/60">
                            <input
                                type="checkbox"
                                checked={allVisibleSelected}
                                onChange={toggleSelectAllVisible}
                                disabled={
                                    filteredProducts.length === 0 ||
                                    deletingSelected
                                }
                                className="accent-[#8B0000]"
                            />
                            Select all shown
                        </label>

                        <button
                            type="button"
                            onClick={handleDeleteSelected}
                            disabled={
                                selectedProductIds.length === 0 ||
                                deletingSelected
                            }
                            className="flex items-center justify-center gap-2 border border-red-900/60 px-4 py-2 text-[10px] uppercase tracking-widest text-red-400 transition-colors hover:bg-red-950/40 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deletingSelected
                                ? 'Deleting...'
                                : `Delete Selected (${selectedProductIds.length})`}
                        </button>
                    </div>
                </div>

                {/* PRODUCT COUNT */}
                <div className="mb-6 text-xs uppercase tracking-widest text-white/40">
                    Showing {filteredProducts.length} of {products.length} products
                </div>

                {/* PRODUCT LIST */}
                {filteredProducts.length === 0 ? (
                    <div className="bg-[#0E0E0E] border border-white/5 p-12 text-center">
                        <Package className="w-12 h-12 text-white/10 mx-auto mb-4" />

                        <h2 className="font-playfair text-xl">
                            {products.length === 0
                                ? 'No Products Yet'
                                : 'No Products in This Category'}
                        </h2>

                        <p className="text-white/40 text-sm mt-2 mb-6">
                            {products.length === 0
                                ? 'Add your first real product to your store.'
                                : `There are no ${categoryFilter} products to show. Try another category.`}
                        </p>

                        {products.length === 0 && (
                            <button
                                onClick={openAddForm}
                                className="bg-crimson hover:bg-crimson-light px-6 py-3 text-xs uppercase tracking-widest"
                            >
                                Add First Product
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {filteredProducts.map((product) => (
                            <div
                                key={product._id}
                                className="bg-[#0E0E0E] border border-white/5 rounded-sm overflow-hidden group"
                            >
                                <div className="relative aspect-square bg-[#151515]">
                                    {product.images?.[0] ? (
                                        <img
                                            src={product.images[0]}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-white/20">
                                            No Image
                                        </div>
                                    )}

                                    {product.featured && (
                                        <span className="absolute top-3 left-3 bg-crimson text-white px-2 py-1 text-[9px] uppercase tracking-widest flex items-center gap-1">
                                            <Star className="w-3 h-3" />
                                            Featured
                                        </span>
                                    )}

                                    {product.isNewProduct && (
                                        <span className="absolute top-3 right-3 bg-white text-black px-2 py-1 text-[9px] uppercase tracking-widest">
                                            New
                                        </span>
                                    )}
                                </div>

                                <div className="p-5">
                                    <div className="mb-3 flex items-center justify-between">
                                        <label className="flex cursor-pointer items-center gap-2 text-[10px] uppercase tracking-widest text-white/50">
                                            <input
                                                type="checkbox"
                                                checked={selectedProductIds.includes(product._id)}
                                                onChange={() =>
                                                    toggleProductSelection(product._id)
                                                }
                                                disabled={deletingSelected}
                                                className="accent-[#8B0000]"
                                            />
                                            Select product
                                        </label>

                                        {selectedProductIds.includes(product._id) && (
                                            <span className="text-[9px] uppercase tracking-widest text-red-400">
                                                Selected
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-[10px] uppercase tracking-widest text-white/40">
                                        {product.brand}
                                    </p>

                                    <h2 className="font-playfair text-lg mt-1 line-clamp-2">
                                        {product.name}
                                    </h2>

                                    <p className="text-xs text-white/40 capitalize mt-1">
                                        {product.category}
                                    </p>

                                    <div className="flex items-center justify-between mt-4">
                                        <div>
                                            {product.price !== null && product.price !== undefined && Number(product.price) > 0 ? (
                                                <span className="font-semibold">
                                                    ₹{Number(product.price).toLocaleString('en-IN')}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-crimson font-medium tracking-wide">
                                                    Price Unset
                                                </span>
                                            )}

                                            {product.discountPrice && (
                                                <span className="ml-2 text-xs text-crimson">
                                                    Sale ₹{Number(product.discountPrice).toLocaleString('en-IN')}
                                                </span>
                                            )}
                                        </div>

                                        <span
                                            className={`text-xs ${Number(product.stock) < 5
                                                    ? 'text-red-400'
                                                    : 'text-emerald-400'
                                                }`}
                                        >
                                            {product.stock} in stock
                                        </span>
                                    </div>

                                    <div className="flex gap-2 mt-5">
                                        <button
                                            onClick={() => openEditForm(product)}
                                            className="flex-1 flex items-center justify-center gap-2 border border-white/10 hover:border-white/30 py-2.5 text-xs uppercase tracking-widest transition-colors"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(product)}
                                            className="px-3 border border-red-900/50 text-red-500 hover:bg-red-950/30 transition-colors"
                                            title="Delete product"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ADD / EDIT MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm overflow-y-auto">
                    <div className="min-h-full flex items-start justify-center p-4 sm:p-8">
                        <div className="w-full max-w-3xl bg-[#0E0E0E] border border-white/10 rounded-sm shadow-2xl my-8">
                            {/* MODAL HEADER */}
                            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                                <div>
                                    <h2 className="font-playfair text-2xl uppercase tracking-wider">
                                        {editingId ? 'Edit Product' : 'Add Product'}
                                    </h2>

                                    <p className="text-xs text-white/40 mt-1">
                                        Enter the real product information for your store.
                                    </p>
                                </div>

                                <button
                                    onClick={closeForm}
                                    disabled={saving || uploading}
                                    className="text-white/50 hover:text-white disabled:opacity-30"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* FORM */}
                            <form
                                onSubmit={handleSubmit}
                                className="p-6 space-y-6"
                            >
                                {/* BASIC INFORMATION */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="admin-label">
                                            Product Name *
                                        </label>
                                        <input
                                            value={form.name}
                                            onChange={(event) =>
                                                updateField('name', event.target.value)
                                            }
                                            placeholder="e.g. Classic Chronograph"
                                            className="admin-input"
                                        />
                                    </div>

                                    <div>
                                        <label className="admin-label">
                                            Brand *
                                        </label>
                                        <input
                                            value={form.brand}
                                            onChange={(event) =>
                                                updateField('brand', event.target.value)
                                            }
                                            placeholder="e.g. Crown & Cuff"
                                            className="admin-input"
                                        />
                                    </div>

                                    <div>
                                        <label className="admin-label">
                                            Category *
                                        </label>
                                        <select
                                            value={form.category}
                                            onChange={(event) =>
                                                updateField('category', event.target.value)
                                            }
                                            className="admin-input"
                                        >
                                            <option value="watches">Watches</option>
                                            <option value="sunglasses">Sunglasses</option>
                                            <option value="perfumes">Perfumes</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="admin-label">
                                            SKU *
                                        </label>
                                        <input
                                            value={form.sku}
                                            onChange={(event) =>
                                                updateField('sku', event.target.value)
                                            }
                                            placeholder="e.g. CC-WAT-001"
                                            className="admin-input"
                                        />
                                    </div>
                                </div>

                                {/* DESCRIPTION */}
                                <div>
                                    <label className="admin-label">
                                        Description *
                                    </label>
                                    <textarea
                                        value={form.description}
                                        onChange={(event) =>
                                            updateField('description', event.target.value)
                                        }
                                        rows={5}
                                        placeholder="Describe the product..."
                                        className="admin-input resize-none"
                                    />
                                </div>

                                {/* PRICE AND STOCK */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                    <div>
                                        <label className="admin-label">
                                            Price (₹) <span className="text-white/30 text-[10px] lowercase font-normal">(optional)</span>
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.price}
                                            onChange={(event) =>
                                                updateField('price', event.target.value)
                                            }
                                            placeholder="Leave empty or set price"
                                            className="admin-input"
                                        />
                                    </div>

                                    <div>
                                        <label className="admin-label">
                                            Discount Price (₹)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.discountPrice}
                                            onChange={(event) =>
                                                updateField('discountPrice', event.target.value)
                                            }
                                            placeholder="3999"
                                            className="admin-input"
                                        />
                                    </div>

                                    <div>
                                        <label className="admin-label">
                                            Stock *
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.stock}
                                            onChange={(event) =>
                                                updateField('stock', event.target.value)
                                            }
                                            placeholder="10"
                                            className="admin-input"
                                        />
                                    </div>
                                </div>

                                {/* IMAGE UPLOAD */}
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <label className="admin-label mb-0">
                                            Product Images *
                                        </label>
                                        <span className="text-[10px] text-white/30">
                                            Maximum 10 images
                                        </span>
                                    </div>

                                    <label
                                        className={`relative flex flex-col items-center justify-center border border-dashed border-white/15 hover:border-crimson bg-white/[0.02] hover:bg-crimson/[0.03] rounded-sm py-10 cursor-pointer transition-colors ${uploading ? 'pointer-events-none opacity-60' : ''
                                            }`}
                                    >
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            onChange={handleImageUpload}
                                            disabled={uploading}
                                            className="hidden"
                                        />

                                        {uploading ? (
                                            <>
                                                <div className="w-8 h-8 border-2 border-crimson border-t-transparent rounded-full animate-spin mb-3" />
                                                <p className="text-sm text-white">
                                                    Uploading images...
                                                </p>
                                                <p className="text-[10px] text-white/30 mt-1">
                                                    Please wait
                                                </p>
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="w-8 h-8 text-white/30 mb-3" />
                                                <p className="text-sm text-white/70">
                                                    Click to upload product images
                                                </p>
                                                <p className="text-[10px] text-white/30 mt-1">
                                                    JPG, PNG, WEBP • Maximum 10MB each
                                                </p>
                                            </>
                                        )}
                                    </label>

                                    {form.images.length > 0 && (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
                                            {form.images.map((image, index) => (
                                                <div
                                                    key={`${image}-${index}`}
                                                    className="relative aspect-square bg-[#151515] rounded-sm overflow-hidden border border-white/10 group"
                                                >
                                                    <img
                                                        src={image}
                                                        alt={`Product ${index + 1}`}
                                                        className="w-full h-full object-cover"
                                                    />

                                                    {index === 0 && (
                                                        <span className="absolute bottom-2 left-2 bg-crimson text-white px-2 py-0.5 text-[8px] uppercase tracking-widest font-semibold z-10">
                                                            Main Image
                                                        </span>
                                                    )}

                                                    {/* REORDER & ACTION CONTROLS */}
                                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                                                        <div className="flex justify-between items-center">
                                                            {index !== 0 ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setMainImage(index)}
                                                                    className="bg-black/80 hover:bg-crimson text-white text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm"
                                                                    title="Set as Main Image"
                                                                >
                                                                    Set Main
                                                                </button>
                                                            ) : <span />}

                                                            <button
                                                                type="button"
                                                                onClick={() => removeImage(index)}
                                                                className="w-6 h-6 bg-black/80 text-white hover:bg-red-700 flex items-center justify-center rounded-sm transition-colors"
                                                                title="Remove Image"
                                                            >
                                                                <X className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>

                                                        <div className="flex justify-center gap-2">
                                                            {index > 0 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => moveImage(index, index - 1)}
                                                                    className="w-6 h-6 bg-black/80 hover:bg-white/20 text-white flex items-center justify-center rounded-sm"
                                                                    title="Move Left"
                                                                >
                                                                    <ChevronLeft className="w-3.5 h-3.5" />
                                                                </button>
                                                            )}
                                                            {index < form.images.length - 1 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => moveImage(index, index + 1)}
                                                                    className="w-6 h-6 bg-black/80 hover:bg-white/20 text-white flex items-center justify-center rounded-sm"
                                                                    title="Move Right"
                                                                >
                                                                    <ChevronRight className="w-3.5 h-3.5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {form.images.length === 0 && (
                                        <div className="flex items-center justify-center gap-2 text-white/20 text-xs py-5">
                                            <ImageIcon className="w-4 h-4" />
                                            No images uploaded yet
                                        </div>
                                    )}
                                </div>

                                {/* SPECIFICATIONS */}
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <label className="admin-label mb-0">
                                            Specifications
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addSpecification}
                                            className="text-xs text-crimson hover:text-crimson-light"
                                        >
                                            + Add Specification
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        {form.specifications.map(([key, value], index) => (
                                            <div
                                                key={index}
                                                className="flex gap-2"
                                            >
                                                <input
                                                    value={key}
                                                    onChange={(event) =>
                                                        updateSpecification(
                                                            index,
                                                            event.target.value,
                                                            value
                                                        )
                                                    }
                                                    placeholder="Name"
                                                    className="admin-input"
                                                />

                                                <input
                                                    value={value}
                                                    onChange={(event) =>
                                                        updateSpecification(
                                                            index,
                                                            key,
                                                            event.target.value
                                                        )
                                                    }
                                                    placeholder="Value"
                                                    className="admin-input"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => removeSpecification(index)}
                                                    className="px-3 border border-white/10 text-red-500 hover:bg-red-950/30"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* OPTIONS */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <label className="flex items-center gap-3 bg-white/5 border border-white/10 p-4 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={form.featured}
                                            onChange={(event) =>
                                                updateField('featured', event.target.checked)
                                            }
                                            className="accent-[#8B0000]"
                                        />
                                        <div>
                                            <p className="text-sm">
                                                Featured Product
                                            </p>
                                            <p className="text-[10px] text-white/40">
                                                Show this product in featured sections.
                                            </p>
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-3 bg-white/5 border border-white/10 p-4 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={form.isNewProduct}
                                            onChange={(event) =>
                                                updateField('isNewProduct', event.target.checked)
                                            }
                                            className="accent-[#8B0000]"
                                        />
                                        <div>
                                            <p className="text-sm">
                                                New Product
                                            </p>
                                            <p className="text-[10px] text-white/40">
                                                Mark this product as a new arrival.
                                            </p>
                                        </div>
                                    </label>
                                </div>

                                {/* FORM BUTTONS */}
                                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-white/10">
                                    <button
                                        type="button"
                                        onClick={closeForm}
                                        disabled={saving || uploading}
                                        className="px-6 py-3 border border-white/10 hover:border-white/30 text-xs uppercase tracking-widest disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving || uploading}
                                        className="bg-crimson hover:bg-crimson-light px-8 py-3 text-xs uppercase tracking-widest font-semibold disabled:opacity-50"
                                    >
                                        {saving
                                            ? 'Saving...'
                                            : editingId
                                                ? 'Update Product'
                                                : 'Create Product'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* STYLES */}
            <style>{`
                .admin-label {
                    display: block;
                    margin-bottom: 0.5rem;
                    font-size: 0.7rem;
                    text-transform: uppercase;
                    letter-spacing: 0.12em;
                    color: rgba(255,255,255,0.5);
                    font-weight: 600;
                }

                .admin-input {
                    width: 100%;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 2px;
                    padding: 0.7rem 0.9rem;
                    color: white;
                    font-size: 0.875rem;
                    outline: none;
                }

                .admin-input:focus {
                    border-color: #8B0000;
                }

                .admin-input::placeholder {
                    color: rgba(255,255,255,0.2);
                }

                select.admin-input option {
                    background: #111111;
                    color: white;
                }
            `}</style>
        </div>
    );
};

export default AdminProducts;
