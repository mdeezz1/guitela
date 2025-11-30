import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { MapPin, Ticket, Instagram, Plus, Minus, Loader2, Youtube, Map, Info } from "lucide-react";
import { FaWhatsapp, FaFacebookF, FaFacebookMessenger, FaXTwitter } from "react-icons/fa6";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";

interface TicketType {
  id: string;
  section: string;
  price: number;
  available: number;
  color: string;
}

const Ingressos = () => {
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartTotal, setCartTotal] = useState(0);
  const [serviceFee, setServiceFee] = useState(0);
  const [couponCode, setCouponCode] = useState("");
  const [expandedSectors, setExpandedSectors] = useState<Record<string, boolean>>({});

  const eventData = {
    name: "Manifesto Musical - Maracanã",
    date: "03/01/2026",
    location: "Maracanã - RIO DE JANEIRO/RJ",
    image: "https://cdn.guicheweb.com.br/gw-bucket/imagenseventos/11-09-2025_07-51-19.jpg",
    cover: "https://cdn.guicheweb.com.br/gw-bucket/imagenseventos/11-09-2025_07-51-30.jpg",
    logo: "https://cdn.guicheweb.com.br/gw-bucket/imagenseventos/11-09-2025_08-44-49.png",
    mapImage: "/mapa-evento.svg",
    instagram: "https://www.instagram.com/manifestomusicaloficial/",
    mapsEmbedUrl: "https://maps.google.com/maps?q=Maracanã,+Rio+de+Janeiro+-+RJ,+Brasil&center=-22.9123598,-43.2265474&t=&z=17&ie=UTF8&iwloc=&output=embed"
  };

  const tickets = [
    { id: 'gramado', section: 'Gramado', price: 290, color: '#53ad53', available: 100 },
    { id: 'inferior-sul', section: 'Inferior Sul', price: 220, color: '#ff78c9', available: 80 },
    { id: 'superior-sul', section: 'Superior Sul', price: 180, color: '#e20615', available: 120 },
    { id: 'inferior-leste', section: 'Inferior Leste', price: 220, color: '#38a1e0', available: 90 },
    { id: 'superior-leste', section: 'Superior Leste', price: 180, color: '#832cb2', available: 110 },
    { id: 'inferior-oeste', section: 'Inferior Oeste', price: 220, color: '#e20615', available: 85 }
  ];

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  }, []);

  useEffect(() => {
    let total = 0;
    Object.entries(cart).forEach(([ticketId, quantity]) => {
      const ticket = tickets.find(t => t.id === ticketId);
      if (ticket) {
        total += ticket.price * quantity;
      }
    });
    setCartTotal(total);
    setServiceFee(total * 0.1);
  }, [cart]);

  const handleShare = (platform: string) => {
    const shareUrl = window.location.href;
    const shareText = `${eventData.name} - ${eventData.date}`;
    
    let url = "";
    switch(platform) {
      case "WhatsApp":
        url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + " " + shareUrl)}`;
        break;
      case "Facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case "Twitter":
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
        break;
    }
    
    if (url) {
      window.open(url, '_blank', 'width=600,height=400');
    }
  };

  const toggleSector = (ticketId: string) => {
    setExpandedSectors(prev => ({
      ...prev,
      [ticketId]: !prev[ticketId]
    }));
  };

  const getTotalItems = () => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  };

  const canAddMore = () => {
    return getTotalItems() < 2;
  };

  const updateQuantity = (ticketId: string, change: number) => {
    setCart(prev => {
      const currentQty = prev[ticketId] || 0;
      const newQty = Math.max(0, currentQty + change);
      
      const ticket = tickets.find(t => t.id === ticketId);
      if (ticket && newQty > ticket.available) {
        toast.error("Quantidade não disponível");
        return prev;
      }

      // Verifica se está tentando adicionar ingresso de categoria diferente
      const selectedCategory = getSelectedCategory();
      if (change > 0 && selectedCategory && selectedCategory !== ticketId && currentQty === 0) {
        toast.error("Você pode comprar apenas uma classe de ingresso por vez", {
          description: "Remova os ingressos do carrinho para adicionar outra categoria",
          duration: 4000
        });
        return prev;
      }

      // Verifica limite total de 2 ingressos
      if (change > 0 && !canAddMore()) {
        toast.error("Você pode comprar no máximo 2 ingressos no total");
        return prev;
      }

      if (newQty === 0) {
        const { [ticketId]: _, ...rest } = prev;
        if (change > 0) {
          toast.success("Ingresso removido do carrinho");
        }
        return rest;
      }

      if (change > 0 && currentQty === 0) {
        toast.success("Ingresso adicionado ao carrinho!");
      }

      return { ...prev, [ticketId]: newQty };
    });
  };

  // Configuração de links de checkout por categoria e quantidade
  const checkoutLinks: Record<string, Record<number, string>> = {
    'gramado': {
      1: 'https://checkout.vendeagora.com/api/public/shopify?product=713649326975&store=7136',
      2: 'https://checkout.vendeagora.com/api/public/shopify?product=713693574745&store=7136'
    },
    'inferior-sul': {
      1: 'https://checkout.vendeagora.com/api/public/shopify?product=713671823655&store=7136',
      2: 'https://checkout.vendeagora.com/api/public/shopify?product=713628786194&store=7136'
    },
    'superior-sul': {
      1: 'https://checkout.vendeagora.com/api/public/shopify?product=713635953134&store=7136',
      2: 'https://checkout.vendeagora.com/api/public/shopify?product=713659448457&store=7136'
    },
    'inferior-leste': {
      1: 'https://checkout.vendeagora.com/api/public/shopify?product=713625669933&store=7136',
      2: 'https://checkout.vendeagora.com/api/public/shopify?product=713649879644&store=7136'
    },
    'superior-leste': {
      1: 'https://checkout.vendeagora.com/api/public/shopify?product=713672598423&store=7136',
      2: 'https://checkout.vendeagora.com/api/public/shopify?product=713691678476&store=7136'
    },
    'inferior-oeste': {
      1: 'https://checkout.vendeagora.com/api/public/shopify?product=713669356652&store=7136',
      2: 'https://checkout.vendeagora.com/api/public/shopify?product=713644731959&store=7136'
    }
  };

  const getSelectedCategory = () => {
    const categories = Object.keys(cart).filter(key => cart[key] > 0);
    return categories.length > 0 ? categories[0] : null;
  };

  const handleCheckout = () => {
    const selectedCategory = getSelectedCategory();
    const totalQuantity = getTotalItems();

    if (!selectedCategory || totalQuantity === 0) {
      toast.error("Adicione ingressos ao carrinho");
      return;
    }

    const checkoutUrl = checkoutLinks[selectedCategory]?.[totalQuantity];

    if (!checkoutUrl || checkoutUrl === '') {
      toast.error("Link de checkout não configurado para esta seleção");
      return;
    }

    // Redireciona para o link de checkout
    window.location.href = checkoutUrl;
  };

  const applyCoupon = () => {
    if (!couponCode.trim()) {
      toast.error("Digite um código de cupom");
      return;
    }
    toast.info("Cupom não encontrado");
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div className="min-h-screen bg-white pb-32">
      <Navbar />
      
      {/* Hero - Banner com logo sobreposto */}
      <div className="relative">
  <div 
    className="relative w-full h-[220px] md:h-[360px] bg-no-repeat bg-top mt-16"
    style={{
      backgroundImage: `url('${eventData.cover}')`,
      backgroundSize: 'contain'
    }}
  >
    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-white pointer-events-none"></div>

    {/* Imagem sobreposta alinhada no topo */}
    <div className="absolute inset-0 flex items-start justify-center pointer-events-none">
      <img 
        src={eventData.logo} 
        alt="Logo do Evento" 
        className="w-full max-w-none h-auto drop-shadow-2xl"
      />
    </div>
    </div>
  </div>

      {/* Conteúdo principal - Card sobreposto */}
      <div className="container mx-auto px-4 -mt-20 md:-mt-24 relative z-10">
        {/* Card principal com info do evento */}
        <div className="bg-white rounded-lg shadow-2xl p-4 md:p-8 mb-8 max-w-5xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:gap-8 lg:items-start">
            {/* Imagem do evento - centralizada no mobile, à esquerda no desktop */}
            <div className="flex justify-center lg:justify-start mb-6 lg:mb-0 lg:w-1/3">
              <div className="w-full max-w-[320px] lg:max-w-none">
                <img 
                  src={eventData.image} 
                  alt={eventData.name}
                  className="w-full rounded-lg shadow-md"
                />
                
                {/* Botões de compartilhar - logo abaixo da imagem */}
                <div className="mt-4">
                  <p className="text-sm text-center text-gray-600 mb-3">Compartilhar</p>
                  <div className="flex gap-3 justify-center">
                    <button 
                      className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                      onClick={() => handleShare("WhatsApp")}
                      title="WhatsApp"
                    >
                      <FaWhatsapp className="h-5 w-5 text-green-600" />
                    </button>
                    <button 
                      className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                      onClick={() => handleShare("Facebook")}
                      title="Facebook"
                    >
                      <FaFacebookF className="h-5 w-5 text-blue-600" />
                    </button>
                    <button 
                      className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                      onClick={() => window.open(`fb-messenger://share/?link=${encodeURIComponent(window.location.href)}`, '_blank')}
                      title="Messenger"
                    >
                      <FaFacebookMessenger className="h-5 w-5 text-blue-500" />
                    </button>
                    <button 
                      className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                      onClick={() => handleShare("Twitter")}
                      title="X (Twitter)"
                    >
                      <FaXTwitter className="h-5 w-5 text-gray-800" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Info do evento - centralizado no mobile, à direita no desktop */}
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left lg:flex-1 space-y-4">
              <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900">
                {eventData.name}
              </h1>
              
              <p className="text-xl md:text-2xl lg:text-3xl text-gray-700">
                {eventData.date}
              </p>
              
              <p className="text-lg lg:text-xl text-gray-600 flex items-center justify-center lg:justify-start gap-2">
                <MapPin className="h-5 w-5 lg:h-6 lg:w-6 flex-shrink-0" />
                <span>{eventData.location}</span>
              </p>
              
              <div className="pt-2">
                <a 
                  href={eventData.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block hover:opacity-70 transition-opacity"
                >
                  <Instagram className="h-7 w-7 lg:h-8 lg:w-8 text-gray-800" />
                </a>
              </div>

              {/* Botões de navegação - apenas ícones */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-2xl lg:max-w-none pt-4">
                <button 
                  onClick={() => document.getElementById('ingressos')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex items-center justify-center p-4 lg:p-5 rounded-lg border-2 border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-all"
                  title="Ingressos"
                >
                  <Ticket className="h-8 w-8 lg:h-10 lg:w-10 text-gray-700" />
                </button>
                
                <button 
                  onClick={() => document.getElementById('localizacao')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex items-center justify-center p-4 lg:p-5 rounded-lg border-2 border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-all"
                  title="Mapa"
                >
                  <Map className="h-8 w-8 lg:h-10 lg:w-10 text-gray-700" />
                </button>
                
                <button 
                  onClick={() => document.getElementById('info')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex items-center justify-center p-4 lg:p-5 rounded-lg border-2 border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-all"
                  title="Informação"
                >
                  <Info className="h-8 w-8 lg:h-10 lg:w-10 text-gray-700" />
                </button>
                
                <button 
                  onClick={() => window.open('https://www.youtube.com', '_blank')}
                  className="flex items-center justify-center p-4 lg:p-5 rounded-lg border-2 border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-all"
                  title="Youtube"
                >
                  <Youtube className="h-8 w-8 lg:h-10 lg:w-10 text-gray-700" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mapa de assentos logo após o card principal */}
        <div className="max-w-5xl mx-auto mb-8">
          <div className="bg-white rounded-lg shadow-md p-4 md:p-6">
            <img 
              src={eventData.mapImage} 
              alt="Mapa do Evento"
              className="w-full h-auto"
            />
          </div>
        </div>

        {/* Resto do conteúdo */}
        <div className="max-w-5xl mx-auto">

          {/* Campo de cupom */}
          <div className="mb-8">
            <Card className="shadow-md">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <h5 className="font-semibold text-lg mb-2">Possui código promocional?</h5>
                  <p className="text-sm text-gray-600">
                    Insira abaixo e veja se temos algum ingresso especial pra você!
                  </p>
                </div>
                <div className="flex gap-2 max-w-md mx-auto">
                  <Input
                    placeholder="Cupom de Desconto"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    onClick={applyCoupon} 
                    variant="secondary"
                    className="px-4"
                  >
                    <Ticket className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Seção de Ingressos */}
          <div id="ingressos" className="mb-8">
            <h2 className="text-3xl font-bold mb-6 text-center text-gray-900">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  CARREGANDO SETORES <Loader2 className="h-6 w-6 animate-spin" />
                </span>
              ) : (
                "INGRESSOS"
              )}
            </h2>
            
            {!loading && (
              <div className="space-y-4">
                {tickets.map((ticket) => {
                  const isExpanded = expandedSectors[ticket.id];
                  return (
                    <div 
                      key={ticket.id} 
                      className={`shadow rounded-lg overflow-hidden transition-colors ${
                        isExpanded ? 'bg-gray-700' : 'bg-gray-100'
                      }`}
                    >
                      <button 
                        onClick={() => toggleSector(ticket.id)}
                        className="w-full flex items-center justify-between p-4 hover:opacity-90 transition-opacity"
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded" 
                            style={{ backgroundColor: ticket.color }}
                          />
                          <div className="text-left">
                            <h3 className={`font-semibold text-lg ${isExpanded ? 'text-white' : 'text-gray-900'}`}>
                              {ticket.section}
                            </h3>
                            <p className={`text-sm ${isExpanded ? 'text-gray-200' : 'text-gray-500'}`}>
                              a partir de R$ {ticket.price},00
                            </p>
                          </div>
                        </div>
                        <span className={`text-xl font-bold ${isExpanded ? 'text-white' : 'text-gray-900'}`}>
                          {isExpanded ? '−' : '+'}
                        </span>
                      </button>
                      
                      {isExpanded && (
                        <div className="bg-gray-100 px-4 py-4 space-y-4">
                          <div className="space-y-1">
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">Ingresso:</span> Inteiro
                            </p>
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">Lote:</span> LOTE EXTRA
                            </p>
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">Valor + Taxa:</span> R$ {ticket.price},00 + R$ 0,00
                            </p>
                          </div>
                          
                          <div className="flex items-center justify-end gap-2 bg-white rounded-lg p-2">
                            <Button 
                              size="icon" 
                              variant="ghost"
                              className="h-8 w-8 hover:bg-gray-100"
                              onClick={() => updateQuantity(ticket.id, -1)}
                              disabled={!cart[ticket.id] || cart[ticket.id] === 0}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-12 text-center font-bold text-gray-900">
                              {cart[ticket.id] || 0}
                            </span>
                            <Button 
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 hover:bg-gray-100"
                              onClick={() => updateQuantity(ticket.id, 1)}
                              disabled={!canAddMore() && (!cart[ticket.id] || cart[ticket.id] === 0)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Separator className="my-8" />

          {/* Informações do evento */}
          <div id="info" className="mb-8">
            <h2 className="text-3xl font-bold mb-6 text-center text-gray-900">
              INFORMAÇÕES
            </h2>
            
            <div className="bg-gray-100 rounded-lg p-6 md:p-8 space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-bold mb-4 text-gray-900">
                  Manifesto Musical de Henrique & Juliano chega ao Maracanã.
                </h3>
                <p className="text-gray-800 text-justify mb-4">
                  Conhecidos por literalmente arrastar multidões, Henrique e Juliano transformam em turnê o show "Manifesto Musical", que os consagrou com o feito histórico de esgotarem, em algumas horas, três datas consecutivas do Allianz Parque/SP. A dupla inicia a tour, que só acontecerá em 2026, dia 03 de janeiro no lendário estádio do Maracanã. Um palco para poucos, que abriga uma multidão de fãs. Fãs que ecoam as canções de Henrique & Juliano por todo o território nacional.
                </p>
                <p className="text-gray-800 text-justify">
                  Esta será a única oportunidade no ano de vivenciar um show da dupla no Rio de Janeiro e, se tratando de Henrique & Juliano, o público pode esperar uma experiência ímpar. Os irmãos, cuidadosos com todos os detalhes, não abrem mão de apresentar o melhor para seus fãs.
                </p>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-bold mb-4 text-gray-900 text-center">
                  Dúvidas Frequentes:
                </h3>
                
                <div className="space-y-4 text-gray-800">
                  <div>
                    <p className="font-semibold">Classificação etária?</p>
                    <p>R. 18 anos.</p>
                  </div>

                  <div>
                    <p className="font-semibold">Quais alimentos serão aceitos na portaria com ingresso solidário?</p>
                    <p>R. Apenas alimentos não perecíveis, embalados de fábrica, dentro do prazo de validade e que não sejam sal, cuscuz ou milharina. Esses itens não serão aceitos na portaria.</p>
                  </div>

                  <div>
                    <p className="font-semibold">Qual horário de abertura dos portões do evento?</p>
                    <p>R. A abertura está prevista para às 15 horas.</p>
                  </div>

                  <div>
                    <p className="font-semibold">Qual horário previsto para início dos shows?</p>
                    <p>R. Serão divulgados próximo a data do evento.</p>
                  </div>

                  <div>
                    <p className="font-semibold">Como faço para me cadastrar no site?</p>
                    <p>R. Quando você efetua sua primeira compra no site, automaticamente, antes de efetuar o pagamento, aparecerá a opção para você se cadastrar. Caso queira efetuar o cadastro antes de comprar os ingressos clique aqui.</p>
                  </div>

                  <div>
                    <p className="font-semibold">É necessário alterar a titularidade do ingresso?</p>
                    <p>R. Caso o titular esteja junto dos dependentes não é obrigatório a alteração. Para os que desejam nomear os ingressos conforme serão utilizados clique aqui.</p>
                  </div>

                  <div>
                    <p className="font-semibold">O evento terá open bar?</p>
                    <p>R. Não! Nenhum dos setores oferecem open bar.</p>
                  </div>

                  <div>
                    <p className="font-semibold">Terá estacionamento?</p>
                    <p>R. Sim, terceirizado. A produção do evento não se responsabiliza pelos veículos deixados nos arredores do evento, aconselhamos ir de Transporte por aplicativo ou Táxi.</p>
                  </div>

                  <div>
                    <p className="font-semibold">É permitido a entrada com copos ou canecas?</p>
                    <p>R. Não será permitida a entrada.</p>
                  </div>

                  <div>
                    <p className="font-semibold">Terá acesso PCD? Qual Setor?</p>
                    <p>R. Sim. Gramado. PCD e acompanhante pagam Meia-Entrada.</p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-bold mb-4 text-gray-900 text-center">
                  INFORMAÇÕES IMPORTANTES:
                </h3>
                
                <div className="space-y-3 text-gray-800 text-sm">
                  <p>Este evento poderá ser gravado, filmado ou fotografado. Ao participar do evento o portador do ingresso concorda e autoriza a utilização gratuita de sua imagem por prazo indeterminado.</p>
                  
                  <p>É proibido a entrada no evento com copos, latas, cadeiras, bancos, objetos pontiagudos e/ou cortantes, guarda-chuvas, armas de fogo, dispositivos explosivos, objetos de vidro e/ou metal, drones, e itens que possam ser utilizados para marketing de emboscada.</p>
                  
                  <p>Cuide dos seus pertences, não nos responsabilizamos por objetos perdidos durante o evento.</p>
                  
                  <p>Leia com atenção os termos de compra antes de realizar a compra.</p>
                  
                  <p>Chegue cedo, evite filas, e divirta-se.</p>
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-8" />

          {/* Regras de venda */}
          <div className="mb-8">
            <Accordion type="single" collapsible className="bg-white rounded-lg shadow-md">
              <AccordionItem value="item-1" className="border-none">
                <AccordionTrigger className="px-6 py-4 text-xl font-semibold hover:no-underline">
                  Regras para venda on-line
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 space-y-3 text-sm text-gray-600">
                  <p>1. Todas as disposições aplicáveis às vendas de ingressos pela plataforma da Guichê Web se encontram previstas nos Termos de Uso, sobre o qual todo(a) usuário(a) cadastrado(a) manifestou ciência e aceite ao realizar seu cadastro, também se encontrando disponíveis ininterruptamente para consulta em nosso site.</p>
                  
                  <p>2. A Guichê Web é uma plataforma intermediária especializada na venda de ingressos online e não organiza os eventos comercializados. Os organizadores utilizam nossa plataforma para ofertar seus eventos ao público, sendo os únicos responsáveis por todo e qualquer assunto relativo ao evento (produção, organização, política de vendas, precificação, setorização, políticas de meia-entrada, atrações, alterações de datas e/ou local de realização do evento, entre outros).</p>
                  
                  <p>3. Como livremente aceito e previsto nos Termos de Uso, a obrigação da Guichê Web se limita estritamente ao uso e manutenção da plataforma de vendas dos ingressos, garantindo sua usabilidade perante os(as) usuários(as) cadastrados(as).</p>
                  
                  <p>4. Cabe ao organizador do evento (e apenas a ele) garantir que suas atividades estejam em conformidade com a legislação aplicável a seu evento, incluindo, mas não apenas, em relação aos documentos necessários para sua realização (alvará de autorização, licença de funcionamento, divulgação e cumprimento de protocolos de políticas sanitárias, entre outros).</p>
                  
                  <p>5. Nosso site (www.guicheweb.com.br) e nosso App (Guichê Web) são os únicos canais oficiais de vendas da Guichê Web. Não nos responsabilizamos, em qualquer hipótese e aspecto, por ingressos adquiridos com terceiros ou por meio de qualquer endereço/domínio diverso do oficial.</p>
                  
                  <p>6. A Guichê Web não permite e repudia a venda de ingressos para eventos irregulares, que não estejam seguindo todas as orientações e protocolos de segurança determinados pelas autoridades governamentais competentes. Consideramos, antes de tudo, a saúde e segurança de todos.</p>
                  
                  <p>7. Para acessar o evento é obrigatória a apresentação do ingresso impresso e assinado ou em formato digital através do App (Guichê Web), juntamente com documento de identificação oficial com foto.</p>
                  
                  <p>8. O não comparecimento ao evento invalidará o ingresso e não permitirá reembolso, em nenhuma hipótese, ante o integral fornecimento do serviço e consequente realização do evento.</p>
                  
                  <p>9. O(a) próprio(a) consumidor(a) é o único e exclusivo responsável por solicitar a transferência de ingressos para outro(a) usuário(a) em sua compra. A Guichê Web não realiza tal transação por conta própria. A alteração de titularidade de um ingresso pode ocorrer somente 1 (uma) vez, qualquer alteração adicional dependerá de aprovação da organização do evento.</p>
                  
                  <p>10. Compras suspeitas ou com evidências de fraude de qualquer natureza no processo de compra serão recusadas, canceladas e/ou reembolsadas. Os(as) usuários(as) entendem que estão sujeitos(as), inclusive, a não aprovações de compras por meio de cartão de crédito em virtude do sistema antifraude das plataformas de pagamento (Mercado Pago, PagSeguro, entre outros).</p>
                  
                  <p>11. Solicitações de estorno/cancelamento em razão do exercício do direito de arrependimento deverão ser efetuadas em até 7 (sete) dias contados da data de compra do ingresso, desde que seja realizada com antecedência mínima de 48 (quarenta e oito) horas antes da realização do evento, conforme item 9.5 dos Termos de Uso. O prazo de 48h busca evitar a utilização indevida de tal mecanismo para repasse de ingressos cancelados a terceiros por parte dos(as) usuários(as).</p>
                  
                  <p>12. Caso não conste da descrição do evento acima quaisquer informações adicionais sobre o evento, como estacionamento, cardápio, line-up, ordem de entrada de artistas e demais, relacionadas exclusivamente à organização do evento, poderão ser solicitadas à Guichê Web, que obterá as informações junto ao organizador para inclusão na descrição da página de vendas.</p>
                  
                  <p>13. Como já previsto na aba de contato em nosso site, o horário de atendimento do SAC da Guichê Web é das 08h às 18h, de segunda à sexta-feira, pelos canais e-mail, redes sociais e telefone.</p>
                  
                  <p>14. Ainda precisa de ajuda? Acesse nosso site e clique em "Contato", localizada na parte inferior de nosso site. Ao acessar este item, você terá acesso a um formulário de contato e todas as formas de nos encaminhar sua mensagem.</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          <Separator className="my-8" />

          {/* Localização */}
          <div id="localizacao" className="mb-8">
            <h2 className="text-3xl font-bold mb-6 text-center text-gray-900">
              LOCALIZAÇÃO
            </h2>
            <Separator className="mb-6" />
            <div className="aspect-video rounded-lg overflow-hidden shadow-md">
              <iframe 
                src={eventData.mapsEmbedUrl}
                className="w-full h-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
              />
            </div>
          </div>

          {/* Rodapé */}
          <footer className="bg-black text-white py-8 rounded-lg">
            <div className="text-center space-y-6">
              {/* Botões de Download */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a 
                  href="https://apps.apple.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-block"
                >
                  <div className="bg-white text-black px-6 py-3 rounded-lg flex items-center gap-3 hover:bg-gray-100 transition-colors">
                    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                    </svg>
                    <div className="text-left">
                      <div className="text-xs">Disponível na</div>
                      <div className="text-lg font-semibold">App Store</div>
                    </div>
                  </div>
                </a>
                
                <a 
                  href="https://play.google.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-block"
                >
                  <div className="bg-white text-black px-6 py-3 rounded-lg flex items-center gap-3 hover:bg-gray-100 transition-colors">
                    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.5,12.92 20.16,13.19L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                    </svg>
                    <div className="text-left">
                      <div className="text-xs">Disponível no</div>
                      <div className="text-lg font-semibold">Google Play</div>
                    </div>
                  </div>
                </a>
              </div>

              {/* Informações da Empresa */}
              <div className="space-y-2 text-sm text-gray-300 px-4">
                <p>Guichê Web Comercialização de Ingressos Ltda - CNPJ - 18.797.249/0001-35</p>
                <p>Todos os preços e condições comerciais estão sujeitos a alteração comercial sem aviso prévio.</p>
                <p>©Todos os direitos reservados.</p>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Carrinho fixo no rodapé */}
      {getTotalItems() > 0 && (
        <div className="fixed bottom-0 left-0 right-0 shadow-2xl z-50" style={{ backgroundColor: 'rgba(29, 115, 28, 0.95)' }}>
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between max-w-5xl mx-auto">
              <div className="flex-1">
                <p className="font-bold text-white text-sm mb-1">
                  {getTotalItems()} {getTotalItems() === 1 ? 'ITEM' : 'ITENS'} NO CARRINHO
                </p>
                <p className="text-2xl font-bold text-white mb-1">
                  {formatCurrency(cartTotal)}
                </p>
                <p className="text-sm text-white">
                  Taxa: R$ 0,00
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <p className="text-sm text-white">Tudo pronto?</p>
                <Button 
                  size="lg"
                  className="bg-white hover:bg-gray-100 text-gray-900 font-semibold"
                  onClick={handleCheckout}
                >
                  CONTINUAR
                  <span className="ml-2">›</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ingressos;
