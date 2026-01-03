from flask import Flask, request, jsonify, render_template, send_from_directory
import logging
from database import SessionLocal, init_db
from client_manager import ClientManager
from handlers import MessageHandler, CommentHandler, StoryMentionHandler
from models import Client
from functools import wraps
import os
from datetime import datetime, timedelta
import random
import hmac
import hashlib
import json

# Configuração de logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Inicializa Flask
app = Flask(__name__)

# Inicializa banco de dados
init_db()
logger.info("✅ Sistema multi-tenant inicializado")


def get_db_session():
    """Retorna sessão do banco"""
    return SessionLocal()


def require_api_key(f):
    """Decorator para rotas que requerem autenticação via API Key"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        api_key = request.headers.get('X-API-Key')
        
        if not api_key:
            return jsonify({'error': 'API Key required'}), 401
        
        db = get_db_session()
        manager = ClientManager(db)
        
        client = manager.validate_api_key(api_key)
        if not client:
            db.close()
            return jsonify({'error': 'Invalid API Key'}), 401
        
        db.close()
        return f(*args, **kwargs, client=client)
    
    return decorated_function


@app.route('/')
def home():
    """Rota inicial - redireciona para login"""
    return render_template('login.html')


@app.route('/login')
def login_page():
    """Página de login"""
    return render_template('login.html')


@app.route('/dashboard')
def dashboard():
    """Dashboard web para visualização de métricas"""
    return render_template('dashboard.html')


@app.route('/dashboard/<int:client_id>')
def dashboard_client(client_id):
    """Dashboard para cliente específico"""
    return render_template('dashboard.html')


@app.route('/notificacoes')
def notificacoes():
    """Página de notificações"""
    return render_template('notificacoes.html')


@app.route('/configuracoes')
def configuracoes():
    """Página de configurações"""
    return render_template('configuracoes.html')


# ==================== Instagram API Routes ====================

@app.route('/api/client/<int:client_id>/config', methods=['GET'])
def get_client_config(client_id):
    """Obtém configurações do cliente"""
    db = get_db_session()
    manager = ClientManager(db)
    
    client = manager.get_client(client_id)
    if not client:
        db.close()
        return jsonify({'success': False, 'message': 'Cliente não encontrado'}), 404
    
    config = {
        'access_token': client.access_token if client.access_token != f"temp_token_{client.id}" and not client.access_token.startswith("temp_token_") else "",
        'instagram_account_id': client.instagram_account_id if client.instagram_account_id != "pending_setup" else "",
        'page_id': client.page_id if client.page_id != "pending_setup" else "",
        'is_connected': (
            client.access_token and 
            not client.access_token.startswith("temp_token_") and
            client.instagram_account_id != "pending_setup"
        )
    }
    
    db.close()
    return jsonify({'success': True, 'config': config})


@app.route('/api/client/<int:client_id>/config', methods=['POST'])
def save_client_config(client_id):
    """Salva configurações do cliente"""
    data = request.json
    access_token = data.get('access_token')
    instagram_account_id = data.get('instagram_account_id')
    page_id = data.get('page_id')
    
    if not access_token or not instagram_account_id or not page_id:
        return jsonify({'success': False, 'message': 'Todos os campos são obrigatórios'}), 400
    
    db = get_db_session()
    manager = ClientManager(db)
    
    client = manager.get_client(client_id)
    if not client:
        db.close()
        return jsonify({'success': False, 'message': 'Cliente não encontrado'}), 404
    
    # Atualiza credenciais
    client.access_token = access_token
    client.instagram_account_id = instagram_account_id
    client.page_id = page_id
    
    try:
        db.commit()
        db.close()
        return jsonify({'success': True, 'message': 'Configurações salvas com sucesso!'})
    except Exception as e:
        db.rollback()
        db.close()
        logger.error(f"Erro ao salvar configurações: {e}")
        return jsonify({'success': False, 'message': 'Erro ao salvar configurações'}), 500


@app.route('/api/instagram/test-connection', methods=['POST'])
def test_instagram_connection():
    """Testa conexão com Instagram API"""
    data = request.json
    access_token = data.get('access_token')
    instagram_account_id = data.get('instagram_account_id')
    
    if not access_token or not instagram_account_id:
        return jsonify({'success': False, 'message': 'Token e Account ID são obrigatórios'}), 400
    
    try:
        import requests
        
        # Testa a conexão buscando informações da conta
        url = f"https://graph.facebook.com/v18.0/{instagram_account_id}"
        params = {
            'fields': 'username,followers_count,media_count',
            'access_token': access_token
        }
        
        response = requests.get(url, params=params)
        
        if response.status_code == 200:
            data = response.json()
            return jsonify({
                'success': True,
                'username': data.get('username'),
                'followers_count': data.get('followers_count'),
                'media_count': data.get('media_count')
            })
        else:
            error_data = response.json()
            return jsonify({
                'success': False,
                'message': error_data.get('error', {}).get('message', 'Erro ao conectar')
            }), 400
            
    except Exception as e:
        logger.error(f"Erro ao testar conexão Instagram: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/client/<int:client_id>/keywords', methods=['GET', 'POST'])
def manage_keywords(client_id):
    """Gerenciar palavras-chave do cliente"""
    try:
        with get_db_session() as session:
            client = session.query(Client).get(client_id)
            
            if not client:
                return jsonify({'success': False, 'message': 'Cliente não encontrado'}), 404
            
            if request.method == 'GET':
                # Retornar keywords atuais
                keywords = client.keywords or []
                return jsonify({'keywords': keywords})
            
            elif request.method == 'POST':
                # Salvar novas keywords
                data = request.json
                keywords = data.get('keywords', [])
                
                client.keywords = keywords
                session.commit()
                
                return jsonify({'success': True, 'message': 'Keywords salvas com sucesso'})
    
    except Exception as e:
        logger.error(f"Erro ao gerenciar keywords: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/client/<int:client_id>/auto-reply', methods=['GET', 'POST'])
def manage_auto_reply(client_id):
    """Gerenciar configuração de resposta automática"""
    try:
        with get_db_session() as session:
            client = session.query(Client).get(client_id)
            
            if not client:
                return jsonify({'success': False, 'message': 'Cliente não encontrado'}), 404
            
            if request.method == 'GET':
                # Retornar configuração atual
                return jsonify({
                    'enabled': client.auto_reply_enabled,
                    'default_message': client.custom_responses.get('default', '') if client.custom_responses else ''
                })
            
            elif request.method == 'POST':
                # Salvar configuração
                data = request.json
                
                client.auto_reply_enabled = data.get('enabled', True)
                
                # Atualizar mensagem padrão
                if 'default_message' in data:
                    custom_responses = client.custom_responses or {}
                    custom_responses['default'] = data['default_message']
                    client.custom_responses = custom_responses
                
                session.commit()
                
                return jsonify({'success': True, 'message': 'Configuração salva com sucesso'})
    
    except Exception as e:
        logger.error(f"Erro ao gerenciar auto-reply: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/webhook/instagram', methods=['GET', 'POST'])
def instagram_webhook():
    """Webhook para receber eventos do Instagram"""
    
    # GET: Verificação do webhook pelo Meta
    if request.method == 'GET':
        verify_token = 'instagram_agent_verify_token'
        
        mode = request.args.get('hub.mode')
        token = request.args.get('hub.verify_token')
        challenge = request.args.get('hub.challenge')
        
        if mode == 'subscribe' and token == verify_token:
            logger.info('✅ Webhook verificado com sucesso')
            return challenge, 200
        else:
            logger.warning('❌ Falha na verificação do webhook')
            return 'Forbidden', 403
    
    # POST: Recebe eventos do Instagram
    elif request.method == 'POST':
        try:
            # Valida assinatura
            signature = request.headers.get('X-Hub-Signature-256', '')
            if signature:
                # Verifica assinatura para garantir que é do Meta
                app_secret = os.environ.get('INSTAGRAM_APP_SECRET', '')
                if app_secret:
                    expected_signature = 'sha256=' + hmac.new(
                        app_secret.encode('utf-8'),
                        request.get_data(),
                        hashlib.sha256
                    ).hexdigest()
                    
                    if not hmac.compare_digest(signature, expected_signature):
                        logger.warning('❌ Assinatura inválida')
                        return 'Forbidden', 403
            
            data = request.get_json()
            logger.info(f'📩 Webhook recebido: {json.dumps(data, indent=2)}')
            
            # Processa eventos
            if data.get('object') == 'instagram':
                for entry in data.get('entry', []):
                    # Processa mensagens
                    for messaging_event in entry.get('messaging', []):
                        process_instagram_message(messaging_event)
                    
                    # Processa comentários
                    for change in entry.get('changes', []):
                        if change.get('field') == 'comments':
                            process_instagram_comment(change.get('value', {}))
            
            return 'EVENT_RECEIVED', 200
            
        except Exception as e:
            logger.error(f'❌ Erro ao processar webhook: {e}')
            return 'Internal Server Error', 500


def process_instagram_message(messaging_event):
    """Processa mensagem recebida do Instagram"""
    try:
        sender_id = messaging_event.get('sender', {}).get('id')
        recipient_id = messaging_event.get('recipient', {}).get('id')
        timestamp = messaging_event.get('timestamp')
        
        message = messaging_event.get('message', {})
        message_text = message.get('text', '').strip().lower()
        
        if not sender_id or not message_text:
            return
        
        logger.info(f'💬 Mensagem de {sender_id}: {message_text}')
        
        # Busca cliente pelo Instagram Account ID
        db = get_db_session()
        try:
            client = db.query(Client).filter_by(instagram_account_id=recipient_id).first()
            
            if not client:
                logger.warning(f'⚠️ Cliente não encontrado para Instagram ID: {recipient_id}')
                return
            
            # Verifica se auto-reply está habilitado
            if not client.auto_reply_enabled:
                logger.info(f'⏸️ Auto-reply desabilitado para cliente {client.id}')
                return
            
            # Detecta keywords
            keywords = client.keywords or []
            custom_responses = client.custom_responses or {}
            
            reply_message = None
            
            # Verifica se mensagem contém alguma keyword
            for keyword in keywords:
                if keyword.lower() in message_text:
                    # Usa resposta customizada se existir
                    reply_message = custom_responses.get(keyword)
                    logger.info(f'🎯 Keyword detectada: {keyword}')
                    break
            
            # Se não encontrou keyword, usa resposta padrão
            if not reply_message:
                reply_message = custom_responses.get('default', 
                    'Olá! Obrigado pela mensagem. Em breve retornaremos o contato.')
            
            # Envia resposta
            if reply_message:
                from instagram_api import InstagramAPI
                api = InstagramAPI(client)
                result = api.send_message(sender_id, reply_message)
                
                if result:
                    logger.info(f'✅ Resposta automática enviada para {sender_id}')
                else:
                    logger.error(f'❌ Falha ao enviar resposta para {sender_id}')
        
        finally:
            db.close()
            
    except Exception as e:
        logger.error(f'❌ Erro ao processar mensagem: {e}')


def process_instagram_comment(comment_data):
    """Processa comentário recebido do Instagram"""
    try:
        comment_id = comment_data.get('id')
        media_id = comment_data.get('media', {}).get('id')
        comment_text = comment_data.get('text', '').strip().lower()
        from_user = comment_data.get('from', {})
        
        if not comment_id or not comment_text:
            return
        
        logger.info(f'💬 Comentário recebido: {comment_text}')
        
        # Busca cliente pela media/account
        db = get_db_session()
        try:
            # Busca cliente com access_token válido e auto_reply ativo
            client = db.query(Client).filter(
                Client.instagram_account_id.isnot(None),
                Client.access_token.isnot(None),
                Client.auto_reply_enabled == True
            ).order_by(Client.id.desc()).first()  # Pega o mais recente
            
            if not client:
                logger.warning(f'⚠️ Nenhum cliente com auto-reply ativo')
                return
            
            # Detecta keywords
            keywords = client.keywords or []
            custom_responses = client.custom_responses or {}
            
            reply_message = None
            
            # Verifica se comentário contém alguma keyword
            for keyword in keywords:
                if keyword.lower() in comment_text:
                    reply_message = custom_responses.get(keyword)
                    logger.info(f'🎯 Keyword detectada no comentário: {keyword}')
                    break
            
            # Se não encontrou keyword, usa resposta padrão
            if not reply_message:
                reply_message = custom_responses.get('default', 
                    'Obrigado pelo comentário! ❤️')
            
            # Responde ao comentário
            if reply_message:
                from instagram_api import InstagramAPI
                api = InstagramAPI(client)
                result = api.reply_to_comment(comment_id, reply_message)
                
                if result:
                    logger.info(f'✅ Resposta ao comentário enviada')
                else:
                    logger.error(f'❌ Falha ao responder comentário')
        
        finally:
            db.close()
            
    except Exception as e:
        logger.error(f'❌ Erro ao processar comentário: {e}')


@app.route('/relatorios')
def relatorios():
    """Página de relatórios e analytics"""
    return render_template('relatorios.html')


@app.route('/como-usar')
def como_usar():
    """Página de ajuda e como usar"""
    return render_template('como-usar.html')


@app.route('/detalhamento')
def detalhamento():
    """Página de detalhamento avançado"""
    return render_template('detalhamento_avancado.html')


@app.route('/mensagens')
def mensagens():
    """Página de mensagens e respostas automáticas"""
    return render_template('mensagens_dm.html')


# ========== WEBHOOKS ==========

@app.route('/webhook/<verify_token>', methods=['GET'])
def webhook_verify(verify_token):
    """
    Verificação do webhook por cliente
    Cada cliente tem seu próprio verify_token único
    """
    mode = request.args.get('hub.mode')
    token = request.args.get('hub.verify_token')
    challenge = request.args.get('hub.challenge')
    
    db = get_db_session()
    manager = ClientManager(db)
    
    # Busca cliente pelo verify_token da URL
    client = manager.get_client_by_verify_token(verify_token)
    
    if not client:
        logger.warning(f"Verify token inválido: {verify_token}")
        db.close()
        return 'Forbidden', 403
    
    if mode == 'subscribe' and token == verify_token:
        logger.info(f"✅ Webhook verificado para cliente {client.id} ({client.name})")
        db.close()
        return challenge, 200
    else:
        logger.warning(f"Falha na verificação do webhook para cliente {client.id}")
        db.close()
        return 'Forbidden', 403


@app.route('/webhook/<verify_token>', methods=['POST'])
def webhook_receive(verify_token):
    """
    Recebe eventos do Instagram via webhook
    Roteado automaticamente para o cliente correto
    """
    try:
        data = request.get_json()
        
        db = get_db_session()
        manager = ClientManager(db)
        
        # Identifica cliente pelo verify_token
        client = manager.get_client_by_verify_token(verify_token)
        
        if not client:
            logger.warning(f"Cliente não encontrado para verify_token: {verify_token}")
            db.close()
            return 'Forbidden', 403
        
        if not client.active:
            logger.warning(f"Cliente {client.id} está desativado")
            db.close()
            return 'CLIENT_INACTIVE', 200
        
        logger.info(f"[Cliente {client.id}] Webhook recebido")
        
        # Log webhook
        webhook = manager.log_webhook(
            event_type='instagram_event',
            payload=data,
            client_id=client.id
        )
        
        # Processa cada entrada
        if 'entry' in data:
            for entry in data['entry']:
                process_entry(entry, client, db, manager)
        
        # Marca webhook como processado
        manager.mark_webhook_processed(webhook.id)
        
        db.close()
        return 'EVENT_RECEIVED', 200
    
    except Exception as e:
        logger.error(f"Erro ao processar webhook: {e}")
        if 'db' in locals():
            db.close()
        return 'ERROR', 500


def process_entry(entry, client, db, manager):
    """Processa cada entrada do webhook para um cliente específico"""
    
    # Processa mensagens
    if 'messaging' in entry:
        for messaging_event in entry['messaging']:
            process_messaging_event(messaging_event, client, db, manager)
    
    # Processa comentários
    if 'changes' in entry:
        for change in entry['changes']:
            process_change_event(change, client, db, manager)


def process_messaging_event(event, client, db, manager):
    """Processa eventos de mensagem"""
    sender_id = event.get('sender', {}).get('id')
    
    # Inicializa handler com contexto do cliente
    message_handler = MessageHandler(client, db, manager)
    
    # Mensagem de texto
    if 'message' in event:
        message = event['message']
        
        # Ignora mensagens enviadas pelo próprio bot
        if 'is_echo' in message:
            return
        
        message_text = message.get('text', '')
        
        if message_text:
            logger.info(f"[Cliente {client.id}] Nova mensagem de {sender_id}: {message_text}")
            message_handler.process_message(sender_id, message_text)
    
    # Menção em story
    elif 'story_mention' in event:
        story_mention = event['story_mention']
        media_id = story_mention.get('id')
        
        story_handler = StoryMentionHandler(client, db, manager)
        story_handler.process_mention(sender_id, media_id)


def process_change_event(change, client, db, manager):
    """Processa eventos de mudança (comentários, etc)"""
    field = change.get('field')
    value = change.get('value')
    
    # Comentário
    if field == 'comments':
        comment_id = value.get('id')
        comment_text = value.get('text', '')
        username = value.get('from', {}).get('username', 'unknown')
        
        comment_handler = CommentHandler(client, db, manager)
        comment_handler.process_comment(comment_id, comment_text, username)
    
    # Menção em post
    elif field == 'mentions':
        logger.info(f"[Cliente {client.id}] Menção em post detectada")


# ========== API DE GERENCIAMENTO ==========

@app.route('/api/clients', methods=['GET'])
def list_clients():
    """Lista todos os clientes (sem autenticação - para admin)"""
    db = get_db_session()
    manager = ClientManager(db)
    
    clients = manager.list_clients(active_only=False)
    result = [client.to_dict() for client in clients]
    
    db.close()
    return jsonify(result)


@app.route('/api/clients', methods=['POST'])
def create_client():
    """
    Cria novo cliente
    POST /api/clients
    Body: {
        "name": "Nome da Empresa",
        "email": "email@empresa.com",
        "access_token": "token_instagram",
        "instagram_account_id": "123456",
        "page_id": "789012",
        "keywords": ["preço", "contato"],
        "custom_responses": {"preço": "Mensagem customizada"}
    }
    """
    try:
        data = request.get_json()
        
        db = get_db_session()
        manager = ClientManager(db)
        
        client = manager.create_client(
            name=data['name'],
            email=data['email'],
            access_token=data['access_token'],
            instagram_account_id=data['instagram_account_id'],
            page_id=data['page_id'],
            keywords=data.get('keywords', []),
            custom_responses=data.get('custom_responses', {}),
            daily_limit=data.get('daily_limit', 1000)
        )
        
        # Gera API Key para o cliente
        api_key = manager.generate_api_key(client.id, "Initial Key")
        
        db.close()
        
        return jsonify({
            'success': True,
            'client': client.to_dict(),
            'api_key': api_key.key,
            'webhook_url': f'/webhook/{client.verify_token}',
            'verify_token': client.verify_token
        }), 201
    
    except Exception as e:
        logger.error(f"Erro ao criar cliente: {e}")
        if 'db' in locals():
            db.close()
        return jsonify({'error': str(e)}), 500


@app.route('/api/clients/<int:client_id>', methods=['GET'])
def get_client(client_id):
    """Obtém detalhes de um cliente"""
    db = get_db_session()
    manager = ClientManager(db)
    
    client = manager.get_client(client_id)
    
    if not client:
        db.close()
        return jsonify({'error': 'Client not found'}), 404
    
    result = client.to_dict()
    db.close()
    
    return jsonify(result)


@app.route('/api/clients/<int:client_id>', methods=['PUT'])
def update_client(client_id):
    """
    Atualiza dados de um cliente
    PUT /api/clients/1
    Body: {"keywords": ["nova", "palavra"]}
    """
    try:
        data = request.get_json()
        
        db = get_db_session()
        manager = ClientManager(db)
        
        client = manager.update_client(client_id, **data)
        
        if not client:
            db.close()
            return jsonify({'error': 'Client not found'}), 404
        
        result = client.to_dict()
        db.close()
        
        return jsonify({'success': True, 'client': result})
    
    except Exception as e:
        logger.error(f"Erro ao atualizar cliente: {e}")
        if 'db' in locals():
            db.close()
        return jsonify({'error': str(e)}), 500


@app.route('/api/clients/<int:client_id>', methods=['DELETE'])
def delete_client(client_id):
    """Desativa cliente (soft delete)"""
    db = get_db_session()
    manager = ClientManager(db)
    
    success = manager.deactivate_client(client_id)
    
    db.close()
    
    if success:
        return jsonify({'success': True, 'message': 'Client deactivated'})
    else:
        return jsonify({'error': 'Client not found'}), 404


@app.route('/api/clients/<int:client_id>/stats', methods=['GET'])
def get_client_stats(client_id):
    """Obtém estatísticas do cliente"""
    db = get_db_session()
    manager = ClientManager(db)
    
    stats = manager.get_client_stats(client_id)
    
    db.close()
    
    if not stats:
        return jsonify({'error': 'Client not found'}), 404
    
    return jsonify(stats)


@app.route('/api/dashboard/metrics', methods=['GET'])
def get_dashboard_metrics():
    """Obtém métricas agregadas para o dashboard"""
    client_id = request.args.get('client_id', 1, type=int)
    
    db = get_db_session()
    manager = ClientManager(db)
    
    client = manager.get_client(client_id)
    if not client:
        db.close()
        return jsonify({'error': 'Client not found'}), 404
    
    stats = manager.get_client_stats(client_id)
    
    # Gera dados de exemplo baseados nas estatísticas reais
    from datetime import datetime, timedelta
    import random
    
    # Métricas principais
    metrics = {
        'investimento': {
            'value': 2075.87,
            'change': -5.8,
            'sparkline': [random.randint(180, 220) for _ in range(10)]
        },
        'conversoes': {
            'value': stats.get('messages_received', 114),
            'change': -5.9,
            'sparkline': [random.randint(10, 25) for _ in range(10)]
        },
        'custo_conversao': {
            'value': 1.09,
            'change': 0.1,
            'sparkline': [random.uniform(0.9, 1.2) for _ in range(10)]
        },
        'cliques': {
            'value': 1977,
            'change': 0.0,
            'sparkline': [random.randint(170, 210) for _ in range(10)]
        },
        'cpc_medio': {
            'value': 1.05,
            'change': -5.8,
            'sparkline': [random.uniform(0.95, 1.15) for _ in range(10)]
        }
    }
    
    # Gráfico principal - últimos 11 dias
    main_chart = {
        'labels': [(datetime.now() - timedelta(days=10-i)).strftime('%b %d') for i in range(11)],
        'datasets': {
            'investimento': [random.randint(350, 670) for _ in range(11)],
            'conversoes': [random.randint(25, 48) for _ in range(11)],
            'custo_conversao': [round(random.uniform(13.5, 14.2), 1) for _ in range(11)]
        }
    }
    
    # Conversões por gênero
    gender_data = {
        'labels': ['Feminino', 'Masculino', 'Indeterminado'],
        'values': [31.8, 51.1, 17.1]
    }
    
    # Palavras-chave
    keywords = [
        {'keyword': 'marketing digital', 'cliques': 61, 'conversoes': 57.92},
        {'keyword': 'agência digital', 'cliques': 46, 'conversoes': 46.33},
        {'keyword': 'consultoria', 'cliques': 23, 'conversoes': 24},
        {'keyword': 'estratégia online', 'cliques': 21, 'conversoes': 19.94},
        {'keyword': 'social media', 'cliques': 17, 'conversoes': 15}
    ]
    
    # Campanhas
    campaigns = [
        {
            'id': 1,
            'name': 'Campanha Principal Q4...',
            'investimento': 375.87,
            'conversoes': 19.0,
            'custo_conversao': 19.78,
            'taxa_conversao': 0,
            'status': 'active'
        },
        {
            'id': 2,
            'name': 'Remarketing Avançado',
            'investimento': 0,
            'conversoes': 0,
            'custo_conversao': 0.0,
            'taxa_conversao': 0,
            'status': 'paused'
        },
        {
            'id': 3,
            'name': 'Conversão Black Friday',
            'investimento': 58.0,
            'conversoes': 0,
            'custo_conversao': 0.0,
            'taxa_conversao': 0,
            'status': 'paused'
        },
        {
            'id': 4,
            'name': 'Teste Novo Público',
            'investimento': 58.0,
            'conversoes': 0,
            'custo_conversao': 0.0,
            'taxa_conversao': 0,
            'status': 'paused'
        },
        {
            'id': 5,
            'name': 'Lançamento Produto',
            'investimento': 58.0,
            'conversoes': 0,
            'custo_conversao': 0.0,
            'taxa_conversao': 0,
            'status': 'warning'
        }
    ]
    
    db.close()
    
    return jsonify({
        'success': True,
        'client': client.to_dict(),
        'metrics': metrics,
        'main_chart': main_chart,
        'gender_data': gender_data,
        'keywords': keywords,
        'campaigns': campaigns,
        'last_updated': datetime.now().isoformat()
    })


@app.route('/api/dashboard/refresh', methods=['POST'])
def refresh_dashboard():
    """Força atualização dos dados do dashboard"""
    client_id = request.json.get('client_id', 1)
    
    db = get_db_session()
    manager = ClientManager(db)
    
    stats = manager.get_client_stats(client_id)
    
    db.close()
    
    return jsonify({
        'success': True,
        'message': 'Dashboard atualizado',
        'timestamp': datetime.now().isoformat()
    })


@app.route('/api/mensagens', methods=['GET'])
def get_mensagens():
    """API para listar mensagens com detalhes completos"""
    client_id = request.args.get('client_id', 1, type=int)
    limit = request.args.get('limit', 50, type=int)
    
    db = get_db_session()
    
    try:
        from models import Message
        
        # Busca mensagens do cliente
        mensagens = db.query(Message).filter(
            Message.client_id == client_id
        ).order_by(Message.created_at.desc()).limit(limit).all()
        
        # Formata dados
        mensagens_data = []
        for msg in mensagens:
            mensagens_data.append({
                'id': msg.id,
                'recipient_id': msg.recipient_id,
                'message_type': msg.message_type,
                'message_text': msg.message_text,
                'sent': msg.sent,
                'error': msg.error,
                'created_at': msg.created_at.strftime('%d/%m/%Y %H:%M:%S') if msg.created_at else '',
                # Dados simulados por enquanto - depois virão do Instagram API
                'is_follower': random.choice([True, False]),
                'follows_back': random.choice([True, False]),
                'ad_source': random.choice(['Campanha Verão 2025', 'Promoção Black Friday', 'Lançamento Produto', 'Tráfego Orgânico', None]),
                'user_name': f'usuario_{msg.recipient_id[:8]}',
                'profile_pic': None
            })
        
        db.close()
        
        return jsonify({
            'success': True,
            'total': len(mensagens_data),
            'mensagens': mensagens_data
        })
        
    except Exception as e:
        logger.error(f"Erro ao buscar mensagens: {e}")
        db.close()
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check para monitoramento"""
    db = get_db_session()
    manager = ClientManager(db)
    
    total_clients = len(manager.list_clients(active_only=False))
    active_clients = len(manager.list_clients(active_only=True))
    
    db.close()
    
    return jsonify({
        'status': 'healthy',
        'total_clients': total_clients,
        'active_clients': active_clients
    })


# ========== ROTAS PROTEGIDAS (COM API KEY) ==========

@app.route('/api/send-message', methods=['POST'])
@require_api_key
def send_message(client):
    """
    Envia mensagem usando API Key do cliente
    Headers: X-API-Key: sk_...
    Body: {"recipient_id": "123", "message": "Olá!"}
    """
    try:
        data = request.get_json()
        
        db = get_db_session()
        manager = ClientManager(db)
        
        message_handler = MessageHandler(client, db, manager)
        
        recipient_id = data['recipient_id']
        message_text = data['message']
        
        result = message_handler.api.send_message(recipient_id, message_text)
        
        manager.log_message(
            client_id=client.id,
            recipient_id=recipient_id,
            message_type='dm',
            message_text=message_text,
            sent=bool(result)
        )
        
        db.close()
        
        return jsonify({'success': True, 'result': result})
    
    except Exception as e:
        logger.error(f"Erro ao enviar mensagem: {e}")
        if 'db' in locals():
            db.close()
        return jsonify({'error': str(e)}), 500


# ==================== Authentication Routes ====================

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Login de usuário"""
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({'success': False, 'message': 'Email e senha são obrigatórios'}), 400
    
    db = get_db_session()
    manager = ClientManager(db)
    
    from models import Client
    import hashlib
    
    # Busca cliente por email
    client = db.query(Client).filter_by(email=email).first()
    
    if not client:
        db.close()
        return jsonify({'success': False, 'message': 'Email ou senha incorretos'}), 401
    
    # Verifica senha
    if not hasattr(client, 'password_hash') or not client.password_hash:
        db.close()
        return jsonify({'success': False, 'message': 'Conta não configurada. Entre em contato com o suporte.'}), 401
    
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    
    if client.password_hash != password_hash:
        db.close()
        return jsonify({'success': False, 'message': 'Email ou senha incorretos'}), 401
    
    # Gera token simples (em produção, usar JWT)
    import secrets
    token = secrets.token_urlsafe(32)
    
    db.close()
    
    return jsonify({
        'success': True,
        'token': token,
        'client_id': client.id,
        'name': client.name
    })


@app.route('/api/auth/register', methods=['POST'])
def register():
    """Registro de novo usuário"""
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    
    if not name or not email or not password:
        return jsonify({'success': False, 'message': 'Todos os campos são obrigatórios'}), 400
    
    if len(password) < 8:
        return jsonify({'success': False, 'message': 'A senha deve ter no mínimo 8 caracteres'}), 400
    
    db = get_db_session()
    
    from models import Client
    import hashlib
    import secrets
    
    # Verifica se email já existe
    existing = db.query(Client).filter_by(email=email).first()
    if existing:
        db.close()
        return jsonify({'success': False, 'message': 'Este email já está cadastrado'}), 400
    
    # Cria hash da senha
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    
    # Cria novo cliente
    new_client = Client(
        name=name,
        email=email,
        access_token=f"temp_token_{secrets.token_urlsafe(16)}",
        instagram_account_id="pending_setup",
        page_id="pending_setup",
        verify_token=secrets.token_urlsafe(32),
        password_hash=password_hash
    )
    
    try:
        db.add(new_client)
        db.commit()
        
        client_id = new_client.id
        db.close()
        
        return jsonify({
            'success': True,
            'message': 'Conta criada com sucesso!',
            'client_id': client_id
        })
    except Exception as e:
        db.rollback()
        db.close()
        logger.error(f"Erro ao criar conta: {e}")
        return jsonify({'success': False, 'message': 'Erro ao criar conta. Tente novamente.'}), 500


if __name__ == '__main__':
    import os
    port = int(os.getenv('PORT', 5000))
    
    logger.info(f"🚀 Iniciando servidor multi-tenant na porta {port}")
    
    app.run(
        host='0.0.0.0',
        port=port,
        debug=True
    )