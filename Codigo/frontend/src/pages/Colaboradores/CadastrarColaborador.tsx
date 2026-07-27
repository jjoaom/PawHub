import React, { useEffect, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
	IonPage,
	IonContent,
	IonHeader,
	IonToolbar,
	IonButtons,
	IonButton,
	IonTitle,
	IonItem,
	IonLabel,
	IonInput,
	IonList,
	IonSpinner,
	IonToast,
	IonCheckbox,
} from '@ionic/react';

import { api } from '../../utils/api';
import { PermissionResponse } from '../../utils/permissionDescriptions';
import { useAuthStore } from '../../store/useAuthStore';

interface RouteParams {
	id?: string;
}

const CadastrarColaborador: React.FC = () => {
	const history = useHistory();
	const { id } = useParams<RouteParams>();

	const isAdmin = useAuthStore((s) => s.isAdmin)();

	const [name, setName] = useState('');
	const [email, setEmail] = useState('');

	const [loading, setLoading] = useState(false);
	const [toast, setToast] = useState<{ msg: string; color?: 'success' | 'danger' } | null>(null);

	const [allPermissions, setAllPermissions] = useState<PermissionResponse[]>([]);
	const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());

	const [originalUser, setOriginalUser] = useState<{
		name: string;
		email: string;
		permissions: string[];
	} | null>(null);

	// ---------------------------
	// LOAD PERMISSIONS (CREATE + EDIT)
	// ---------------------------
	useEffect(() => {
		if (!isAdmin) return;

		const fetchPermissions = async () => {
			try {
				const res = await api.get('/permissions');
				setAllPermissions(res.data || []);
			} catch {
				setAllPermissions([]);
			}
		};

		fetchPermissions();
	}, [isAdmin]);

	// ---------------------------
	// LOAD USER (EDIT MODE ONLY)
	// ---------------------------
	useEffect(() => {
		if (!id) return;

		const fetchUser = async () => {
			setLoading(true);
			try {
				const res = await api.get(`/users/${id}`);
				const u = res.data;

				setName(u.name || '');
				setEmail(u.email || '');

				const perms = Array.isArray(u.permissions) ? u.permissions : [];

				setOriginalUser({
					name: u.name || '',
					email: u.email || '',
					permissions: perms,
				});

				setSelectedPermissions(new Set(perms));
			} catch {
				setToast({ msg: 'Erro ao carregar usuário', color: 'danger' });
			} finally {
				setLoading(false);
			}
		};

		fetchUser();
	}, [id]);

	// ---------------------------
	// SUBMIT
	// ---------------------------
	const handleSubmit = async (e?: React.FormEvent) => {
		e?.preventDefault();
		setLoading(true);

		try {
			if (id) {
				// UPDATE
				const payload: any = {};

				if (!originalUser || name !== originalUser.name) payload.name = name;
				if (!originalUser || email !== originalUser.email) payload.email = email;

				if (isAdmin) {
					const selected = Array.from(selectedPermissions).sort();
					const original = (originalUser?.permissions || []).slice().sort();

					if (selected.join('|') !== original.join('|')) {
						payload.permissions = selected;
					}
				}

				await api.put(`/users/${id}`, payload);

				setToast({ msg: 'Usuário atualizado com sucesso', color: 'success' });
			} else {
				// CREATE
				const payload: any = {
					name,
					email,
				};

				if (isAdmin) {
					payload.permissions = Array.from(selectedPermissions);
				}

				await api.post('/users', payload);

				setToast({ msg: 'Usuário criado com sucesso', color: 'success' });
			}

			setTimeout(() => history.push('/colaboradores'), 800);
		} catch {
			setToast({ msg: 'Erro na operação', color: 'danger' });
		} finally {
			setLoading(false);
		}
	};

	// ---------------------------
	// UI
	// ---------------------------
	return (
		<IonPage>
			<IonHeader>
				<IonToolbar>
					<IonButtons slot="start">
						<IonButton onClick={() => history.goBack()}>Voltar</IonButton>
					</IonButtons>
					<IonTitle>{id ? 'Editar Colaborador' : 'Novo Colaborador'}</IonTitle>
				</IonToolbar>
			</IonHeader>

			<IonContent className="ion-padding">
				<form onSubmit={handleSubmit}>
					<IonList>
						<IonItem>
							<IonLabel position="stacked">Nome</IonLabel>
							<IonInput
								value={name}
								onIonInput={(e: any) => setName(e.detail.value ?? '')}
								required
							/>
						</IonItem>

						<IonItem>
							<IonLabel position="stacked">Email</IonLabel>
							<IonInput
								type="email"
								value={email}
								onIonInput={(e: any) => setEmail(e.detail.value ?? '')}
								required
							/>
						</IonItem>

						<div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
							<IonButton type="submit" disabled={loading}>
								{loading ? <IonSpinner name="crescent" /> : id ? 'Salvar' : 'Criar'}
							</IonButton>

							<IonButton fill="clear" onClick={() => history.push('/colaboradores')}>
								Cancelar
							</IonButton>
						</div>
					</IonList>
				</form>

				{isAdmin && (
					<IonList>
						<IonItem lines="none">
							<IonLabel>
								<strong>Permissões</strong>
							</IonLabel>
						</IonItem>

						{allPermissions.map((perm) => (
							<IonItem
								key={perm.name}
								button
								onClick={() => {
									setSelectedPermissions((prev) => {
										const copy = new Set(prev);
										if (copy.has(perm.name)) copy.delete(perm.name);
										else copy.add(perm.name);
										return copy;
									});
								}}
							>
								<IonLabel>{perm.description}</IonLabel>

								<IonCheckbox
									slot="end"
									checked={selectedPermissions.has(perm.name)}
									onIonChange={() => {
										setSelectedPermissions((prev) => {
											const copy = new Set(prev);
											if (copy.has(perm.name)) copy.delete(perm.name);
											else copy.add(perm.name);
											return copy;
										});
									}}
								/>
							</IonItem>
						))}
					</IonList>
				)}

				<IonToast
					isOpen={!!toast}
					message={toast?.msg}
					color={toast?.color}
					duration={2000}
					onDidDismiss={() => setToast(null)}
				/>
			</IonContent>
		</IonPage>
	);
};

export default CadastrarColaborador;