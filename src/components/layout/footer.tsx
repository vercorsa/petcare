export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-center items-center gap-6">
          <a href="#" className="text-gray-600 hover:text-rose-600 transition-colors text-sm">
            Sobre
          </a>
          <span className="hidden md:inline text-gray-300">|</span>
          <a href="#" className="text-gray-600 hover:text-rose-600 transition-colors text-sm">
            Contato
          </a>
          <span className="hidden md:inline text-gray-300">|</span>
          <a href="#" className="text-gray-600 hover:text-rose-600 transition-colors text-sm">
            Política de Privacidade
          </a>
        </div>
        <div className="text-center mt-6 text-gray-500 text-sm">
          © 2025 PetCare. Todos os direitos reservados.
        </div>
        <div className="text-center mt-2 text-gray-400 text-xs">
          Este é um projeto pessoal de portfólio e não representa um serviço real de adoção de animais.
        </div>
      </div>
    </footer>
  )
}
