import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function RouteError() {
    const error = useRouteError();

    if (isRouteErrorResponse(error)) {
        const title = error.status === 404 ? "Página Não Encontrada" : "Ocorreu um erro";
        const description =
            error.status === 404
                ? "A página que você está procurando não existe."
                : "Desculpe, algo deu errado. Por favor, tente novamente mais tarde.";
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-4">
                <div className="max-w-lg space-y-3">
                    <h1 className="text-3xl font-bold">{title}</h1>
                    <p className="text-muted-foreground">{description}</p>
                    <Button asChild>
                        <Link to="/">Voltar para a Home</Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-xl space-y-3">
                <h1 className="text-3xl font-bold">Erro Desconhecido</h1>
                <p className="text-muted-foreground">
                  Ocorreu um erro inesperado. Por favor, verifique o console e a ligação com o servidor.
                </p>
                <Button asChild>
                  <Link to="/">Voltar para a Home</Link>
                </Button>
            </div>
        </div>
    );
}