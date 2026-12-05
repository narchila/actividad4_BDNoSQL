import streamlit as st
import joblib
import pandas as pd

st.set_page_config(page_title='📦 Predictor de Estado de Órdenes – E-commerce', page_icon='📦')

# Cargar modelo y pre-procesamiento
artifact = joblib.load('modelo_taller.joblib')
model = artifact['model']
scaler = artifact['scaler']
target_column = artifact['target_column']
feature_cols = [c for c in artifact['encoder_columns'] if c != target_column]
categorias = artifact.get('categorias', {})
num_cols = artifact.get('num_cols', list(scaler.feature_names_in_))

st.title('📦 Predictor de Estado de Órdenes – E-commerce')
st.caption(f"Modelo: {artifact.get('model_name', type(model).__name__)}")
st.write('Describe la orden y presiona **Predecir**.')

col1, col2 = st.columns(2)
with col1:
    tiempo = st.number_input('Tiempo de entrega (días)', min_value=0, max_value=120, value=30, step=1)
    total = st.number_input('Total de la orden (USD)', min_value=0.0, value=4000.0, step=100.0)
    cantidad = st.number_input('Cantidad de ítems', min_value=1, max_value=5, value=3, step=1)
    mes = st.selectbox('Mes de la orden', list(range(1, 13)))
with col2:
    resena = st.checkbox('¿El cliente dejó reseña?')
    seleccion = {c: st.selectbox(c.replace('_', ' ').capitalize(), opciones)
                 for c, opciones in categorias.items()}

if st.button('Predecir'):
    try:
        # Fila con todas las columnas que espera el modelo, en el mismo orden del entrenamiento
        fila = dict.fromkeys(feature_cols, 0)
        numericos = {'tiempo_entrega_dias': tiempo, 'total_orden': total, 'cantidad_items': cantidad,
                     'mes_orden': mes, 'tiene_resena': int(resena)}
        fila.update({k: v for k, v in numericos.items() if k in fila})
        # One-hot: la categoría base (eliminada por drop_first) queda con todas sus columnas en 0
        for c, valor in seleccion.items():
            if f'{c}_{valor}' in fila:
                fila[f'{c}_{valor}'] = 1

        df_input = pd.DataFrame([fila])[feature_cols]
        df_input[num_cols] = scaler.transform(df_input[num_cols])
        pred = model.predict(df_input)
        st.success(f'Predicción del estado: {pred[0]}')

        # Probabilidades de cada clase con predict_proba
        if hasattr(model, 'predict_proba'):
            probas = model.predict_proba(df_input)[0]
            df_proba = pd.DataFrame({
                'Estado': [str(c) for c in model.classes_],
                'Probabilidad': probas
            }).sort_values('Probabilidad', ascending=False)
            st.subheader('Probabilidad por estado')
            st.bar_chart(df_proba.set_index('Estado'))
            st.metric('Confianza de la predicción', f"{probas.max() * 100:.1f} %")
        else:
            st.info('Este modelo no permite calcular probabilidades.')
    except Exception as e:
        st.error(f'Error al predecir: {e}')
