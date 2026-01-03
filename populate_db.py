"""Script para popular banco de dados com dados de teste"""
from database import SessionLocal
from client_manager import ClientManager
from models import Message
from datetime import datetime, timedelta
import random

def populate_test_data():
    db = SessionLocal()
    manager = ClientManager(db)
    
    print("🔧 Populando banco de dados com dados de teste...")
    
    # Cria cliente de teste se não existir
    client = manager.get_client(1)
    if not client:
        print("Criando cliente de teste...")
        # Aqui você precisaria adicionar método create_client no ClientManager
        # Por enquanto, vamos apenas adicionar mensagens
    
    # Campanhas de anúncio para variar
    campanhas = [
        "Campanha Verão 2025",
        "Promoção Black Friday",
        "Lançamento Produto",
        "Tráfego Orgânico",
        None  # Sem campanha
    ]
    
    # Tipos de mensagem
    tipos = ['dm', 'comment', 'story_mention']
    
    # Mensagens de exemplo
    mensagens_exemplo = [
        "Olá! Obrigado pelo seu interesse. Como posso ajudar?",
        "Olá! Ficamos felizes com seu comentário. Confira nossos produtos!",
        "Olá! Vimos sua menção. Vamos conversar?",
        "Oi! Obrigado por nos marcar. Como podemos ajudar?",
        "Olá! Seu comentário foi muito importante para nós!"
    ]
    
    # Cria 50 mensagens de teste
    for i in range(50):
        dias_atras = random.randint(0, 30)
        data_criacao = datetime.now() - timedelta(days=dias_atras)
        
        mensagem = Message(
            client_id=1,
            recipient_id=f"instagram_user_{random.randint(10000, 99999)}",
            message_type=random.choice(tipos),
            message_text=random.choice(mensagens_exemplo),
            user_name=f"usuario_{random.randint(1000, 9999)}",
            is_follower=random.choice([True, False]),
            follows_back=random.choice([True, False]),
            ad_source=random.choice(campanhas),
            ad_campaign_id=f"camp_{random.randint(1000, 9999)}" if random.random() > 0.3 else None,
            sent=True,
            created_at=data_criacao
        )
        
        db.add(mensagem)
    
    db.commit()
    print(f"✅ {50} mensagens de teste criadas!")
    
    # Mostra estatísticas
    total = db.query(Message).count()
    seguidores = db.query(Message).filter(Message.is_follower == True).count()
    de_ads = db.query(Message).filter(Message.ad_source.isnot(None)).filter(Message.ad_source != 'Tráfego Orgânico').count()
    
    print(f"\n📊 Estatísticas:")
    print(f"  Total de mensagens: {total}")
    print(f"  Para seguidores: {seguidores} ({(seguidores/total*100):.1f}%)")
    print(f"  De anúncios: {de_ads} ({(de_ads/total*100):.1f}%)")
    
    db.close()

if __name__ == '__main__':
    populate_test_data()
