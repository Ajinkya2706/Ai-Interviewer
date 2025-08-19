import AllResume from "./_components/AllResume";
import CreateResume from "./_components/CreateResume";

export default async function AIResume() {
  return (
    <>
      <div className="space-y-8">
        <CreateResume />
        <AllResume />
      </div>
    </>
  );
};


