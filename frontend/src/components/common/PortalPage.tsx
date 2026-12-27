interface PortalPageProps {
  title: string;
  description: string;
}

const PortalPage = ({ title, description }: PortalPageProps) => {
  return (
    <section className="p-6">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="mt-2 text-gray-500">{description}</p>
      <div className="mt-6 rounded-xl border bg-white p-8">
        <p className="text-gray-500">
          Feature implementation pending API integration.
        </p>
      </div>
    </section>
  );
};

export default PortalPage;
